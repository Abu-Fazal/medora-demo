import { DEMO_REFERENCE_DATE, ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import { storeService } from './store.service';
import '../data/seedData';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseYMD(ymd) {
  if (!ymd) return new Date(`${DEMO_REFERENCE_DATE}T00:00:00Z`);
  const d = new Date(`${String(ymd).slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? new Date(`${DEMO_REFERENCE_DATE}T00:00:00Z`) : d;
}

function formatYMD(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

export function addDaysYMD(ymd, days) {
  const base = parseYMD(ymd);
  const next = new Date(base.getTime() + Number(days || 0) * MS_PER_DAY);
  return formatYMD(next);
}

export function computeRefillMetrics(record, refDate = DEMO_REFERENCE_DATE) {
  const duration = Math.max(1, Number(record.durationDays) || 15);
  const purchaseDate = record.purchaseDate || refDate;
  const endDate = addDaysYMD(purchaseDate, duration);
  const nextVisitDate = addDaysYMD(endDate, -1);

  const endMs = parseYMD(endDate).getTime();
  const refMs = parseYMD(refDate).getTime();
  const daysLeft = Math.round((endMs - refMs) / MS_PER_DAY);

  let refillUrgency = 'ACTIVE';
  let urgencyLabel = `${daysLeft} days left`;
  let urgencyRank = 4;

  if (daysLeft < 0) {
    refillUrgency = 'OVERDUE';
    urgencyLabel = `Overdue by ${Math.abs(daysLeft)}d`;
    urgencyRank = 0;
  } else if (daysLeft === 0) {
    refillUrgency = 'ENDS_TODAY';
    urgencyLabel = 'Ends Today';
    urgencyRank = 1;
  } else if (daysLeft === 1) {
    refillUrgency = 'ENDS_TOMORROW';
    urgencyLabel = 'Ends Tomorrow';
    urgencyRank = 2;
  } else if (daysLeft <= 3) {
    refillUrgency = 'DUE_SOON';
    urgencyLabel = `Due in ${daysLeft} days`;
    urgencyRank = 3;
  }

  return {
    ...record,
    branchId: record.branchId || 'branch_gk2',
    durationDays: duration,
    purchaseDate,
    endDate,
    nextVisitDate,
    daysLeft,
    refillUrgency,
    urgencyLabel,
    urgencyRank
  };
}

export function buildRefillReminderMessage(record) {
  const timing =
    record.daysLeft < 0
      ? `aapki ${record.medicineName} ${record.endDate} ko khatam ho chuki hai`
      : record.daysLeft === 0
      ? `aapki ${record.medicineName} aaj (${record.endDate}) khatam ho rahi hai`
      : record.daysLeft === 1
      ? `aapki ${record.medicineName} kal (${record.endDate}) khatam hone wali hai`
      : `aapki ${record.medicineName} ${record.endDate} ko khatam hogi`;

  return `Namaste ${record.customerName} ji, Medora Pharmacy se reminder: ${timing}. Aap ${record.nextVisitDate} ko counter se apna refill collect kar sakte hain ya home dispatch request bhej sakte hain.`;
}

export const patientCareService = {
  // ---------------- PATIENT REFILLS & MEDICINE ORDERS ----------------
  listRefills({ branchId = 'ALL', customerId = null, customerEmail = null } = {}) {
    const raw = storageAdapter.getItems(ENTITIES.PATIENT_REFILLS, []);
    let list = (Array.isArray(raw) ? raw : []).map((r) => computeRefillMetrics(r));

    if (branchId && branchId !== 'ALL') {
      list = list.filter((r) => r.branchId === branchId);
    }
    if (customerId || customerEmail) {
      const targetEmail = String(customerEmail || '').toLowerCase();
      list = list.filter(
        (r) =>
          (customerId && r.customerId === customerId) ||
          (targetEmail && String(r.email || '').toLowerCase() === targetEmail)
      );
    }

    return list.sort((a, b) => a.urgencyRank - b.urgencyRank || a.daysLeft - b.daysLeft);
  },

  getRefillSummary({ branchId = 'ALL' } = {}) {
    const all = this.listRefills({ branchId });
    const overdue = all.filter((r) => r.refillUrgency === 'OVERDUE');
    const endsToday = all.filter((r) => r.refillUrgency === 'ENDS_TODAY');
    const endsTomorrow = all.filter((r) => r.refillUrgency === 'ENDS_TOMORROW');
    const dueSoon = all.filter((r) => r.refillUrgency === 'DUE_SOON');
    const active = all.filter((r) => r.refillUrgency === 'ACTIVE');
    const urgent = [...overdue, ...endsToday, ...endsTomorrow];
    const reminded = all.filter((r) => r.reminderSent);

    return {
      total: all.length,
      overdue: overdue.length,
      endsToday: endsToday.length,
      endsTomorrow: endsTomorrow.length,
      dueSoon: dueSoon.length,
      active: active.length,
      urgentCount: urgent.length,
      urgentList: urgent,
      remindedCount: reminded.length
    };
  },

  createRefillOrder(payload) {
    const item = {
      refillId: `ref_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      customerId: payload.customerId || `usr_${Date.now()}`,
      customerName: String(payload.customerName || '').trim(),
      phone: String(payload.phone || '').trim(),
      email: String(payload.email || '').trim(),
      branchId: payload.branchId || storeService.getActiveBranch()?.branchId || 'branch_gk2',
      medicineId: payload.medicineId || '',
      medicineName: String(payload.medicineName || '').trim(),
      dosageSchedule: String(payload.dosageSchedule || 'As directed by physician').trim(),
      quantityDispensed: String(payload.quantityDispensed || '1 Pack').trim(),
      purchaseDate: payload.purchaseDate || DEMO_REFERENCE_DATE,
      durationDays: Math.max(1, Number(payload.durationDays) || 15),
      fulfillmentType: payload.fulfillmentType || 'Counter Pickup',
      orderStatus: payload.orderStatus || 'ORDERED',
      rxFileName: payload.rxFileName || '',
      reminderSent: false,
      lastRemindedAt: '',
      lastReminderChannel: '',
      lastReminderMessage: '',
      staffNote: payload.staffNote || ''
    };

    const res = storageAdapter.updateItems(
      ENTITIES.PATIENT_REFILLS,
      (prev) => [item, ...(Array.isArray(prev) ? prev : [])],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        actor: payload.createdByAdmin ? 'Dr. R. K. Verma' : item.customerName || 'Patient',
        role: payload.createdByAdmin ? 'ADMIN' : 'USER',
        module: 'Patient Refills',
        action: 'CREATE',
        entityId: item.refillId,
        summary: `${item.customerName} ordered/dispensed ${item.medicineName} (${item.durationDays} days)`
      });
    }
    return { ok: res.ok, data: computeRefillMetrics(item) };
  },

  logReminder(refillId, { channel = 'WHATSAPP', message = '', staffNote = '' } = {}) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.PATIENT_REFILLS,
      (prev) =>
        (Array.isArray(prev) ? prev : []).map((row) => {
          if (row.refillId !== refillId) return row;
          const computed = computeRefillMetrics(row);
          const finalMsg = message.trim() || buildRefillReminderMessage(computed);
          updated = {
            ...row,
            reminderSent: true,
            lastRemindedAt: new Date().toISOString(),
            lastReminderChannel: channel,
            lastReminderMessage: finalMsg,
            staffNote: staffNote !== undefined && staffNote !== '' ? staffNote : row.staffNote
          };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Refill Reminders',
        action: 'UPDATE',
        entityId: refillId,
        summary: `Sent ${channel} refill reminder to ${updated.customerName} for ${updated.medicineName}`
      });
    }
    return { ok: res.ok, data: updated ? computeRefillMetrics(updated) : null };
  },

  markRefillRenewed(refillId, { durationDays, quantityDispensed, purchaseDate = DEMO_REFERENCE_DATE } = {}) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.PATIENT_REFILLS,
      (prev) =>
        (Array.isArray(prev) ? prev : []).map((row) => {
          if (row.refillId !== refillId) return row;
          updated = {
            ...row,
            purchaseDate,
            durationDays: Math.max(1, Number(durationDays) || row.durationDays || 15),
            quantityDispensed: quantityDispensed || row.quantityDispensed,
            orderStatus: 'DISPENSED',
            reminderSent: false,
            lastRemindedAt: '',
            lastReminderChannel: '',
            lastReminderMessage: ''
          };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Patient Refills',
        action: 'UPDATE',
        entityId: refillId,
        summary: `Renewed ${updated.medicineName} (${updated.durationDays} days) for ${updated.customerName}`
      });
    }
    return { ok: res.ok, data: updated ? computeRefillMetrics(updated) : null };
  },

  updateOrderStatus(refillId, orderStatus) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.PATIENT_REFILLS,
      (prev) =>
        (Array.isArray(prev) ? prev : []).map((row) => {
          if (row.refillId !== refillId) return row;
          updated = { ...row, orderStatus };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Medicine Orders',
        action: 'UPDATE',
        entityId: refillId,
        summary: `Updated ${updated.customerName} order (${updated.medicineName}) to ${orderStatus}`
      });
    }
    return { ok: res.ok, data: updated ? computeRefillMetrics(updated) : null };
  },

  deleteRefill(refillId) {
    const target = this.listRefills().find((r) => r.refillId === refillId);
    const res = storageAdapter.updateItems(
      ENTITIES.PATIENT_REFILLS,
      (prev) => (Array.isArray(prev) ? prev.filter((r) => r.refillId !== refillId) : []),
      [],
      'DELETE'
    );
    if (res.ok && target) {
      auditService.log({
        module: 'Patient Refills',
        action: 'DELETE',
        entityId: refillId,
        summary: `Removed refill record for ${target.customerName} (${target.medicineName})`
      });
    }
    return { ok: res.ok };
  },

  // ---------------- APPOINTMENTS & CONSULTATIONS ----------------
  listAppointments({ branchId = 'ALL', customerId = null, customerEmail = null } = {}) {
    const raw = storageAdapter.getItems(ENTITIES.APPOINTMENTS, []);
    let list = Array.isArray(raw) ? [...raw] : [];
    if (branchId && branchId !== 'ALL') {
      list = list.filter((a) => (a.branchId || 'branch_gk2') === branchId);
    }
    if (customerId || customerEmail) {
      const targetEmail = String(customerEmail || '').toLowerCase();
      list = list.filter(
        (a) =>
          (customerId && a.customerId === customerId) ||
          (targetEmail && String(a.email || '').toLowerCase() === targetEmail)
      );
    }
    return list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  getPendingAppointmentCount() {
    const raw = storageAdapter.getItems(ENTITIES.APPOINTMENTS, []);
    return (Array.isArray(raw) ? raw : []).filter((a) => a.status === 'PENDING').length;
  },

  createAppointment(payload) {
    const item = {
      appointmentId: `apt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      customerId: payload.customerId || `usr_${Date.now()}`,
      customerName: String(payload.customerName || '').trim(),
      phone: String(payload.phone || '').trim(),
      email: String(payload.email || '').trim(),
      branchId: payload.branchId || storeService.getActiveBranch()?.branchId || 'branch_gk2',
      pharmacistId: payload.pharmacistId || 'ph_verma',
      pharmacistName: payload.pharmacistName || 'Dr. R. K. Verma (Chief Pharmacist)',
      consultationType: payload.consultationType || 'In-Store Consultation',
      date: payload.date || '2026-12-31',
      timeSlot: payload.timeSlot || '11:00 AM',
      reason: String(payload.reason || '').trim(),
      status: 'PENDING',
      staffNote: '',
      createdAt: new Date().toISOString()
    };

    const res = storageAdapter.updateItems(
      ENTITIES.APPOINTMENTS,
      (prev) => [item, ...(Array.isArray(prev) ? prev : [])],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        actor: item.customerName || 'Patient',
        role: 'USER',
        module: 'Appointments',
        action: 'CREATE',
        entityId: item.appointmentId,
        summary: `Booked ${item.consultationType} with ${item.pharmacistName} on ${item.date}`
      });
    }
    return { ok: res.ok, data: item };
  },

  updateAppointment(appointmentId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.APPOINTMENTS,
      (prev) =>
        (Array.isArray(prev) ? prev : []).map((row) => {
          if (row.appointmentId !== appointmentId) return row;
          updated = { ...row, ...patch };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Appointments',
        action: 'UPDATE',
        entityId: appointmentId,
        summary: `Updated ${updated.customerName} appointment to ${updated.status}`
      });
    }
    return { ok: res.ok, data: updated };
  },

  deleteAppointment(appointmentId) {
    const target = this.listAppointments().find((a) => a.appointmentId === appointmentId);
    const res = storageAdapter.updateItems(
      ENTITIES.APPOINTMENTS,
      (prev) => (Array.isArray(prev) ? prev.filter((a) => a.appointmentId !== appointmentId) : []),
      [],
      'DELETE'
    );
    if (res.ok && target) {
      auditService.log({
        module: 'Appointments',
        action: 'DELETE',
        entityId: appointmentId,
        summary: `Deleted appointment for ${target.customerName}`
      });
    }
    return { ok: res.ok };
  }
};
