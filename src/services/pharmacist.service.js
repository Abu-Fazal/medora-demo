import { ENTITIES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SLOTS = ['Morning', 'Evening', 'Night'];

export const pharmacistService = {
  list() {
    return storageAdapter.getItems(ENTITIES.PHARMACISTS, []);
  },

  listPublic() {
    return this.list().filter((p) => p.publicVisible !== false);
  },

  getPrimaryPharmacist() {
    const all = this.listPublic();
    return all.find((p) => p.isPrimaryPublic) || all[0] || null;
  },

  getWeeklyRosterMatrix() {
    const staff = this.list();
    return WEEKDAYS.map((day) => {
      const row = { day };
      for (const slot of SLOTS) {
        const assigned = staff.find((p) =>
          (p.shifts || []).some((s) => s.day === day && s.slot === slot)
        );
        row[slot] = assigned ? assigned.pharmacistId : '';
      }
      return row;
    });
  },

  create(payload) {
    const item = {
      pharmacistId: `ph_${Date.now()}`,
      branchId: 'branch_gk2',
      photoUrl: '/images/pharmacist_verma.jpg',
      languages: ['English', 'Hindi'],
      specializations: ['Prescription Verification'],
      isPrimaryPublic: false,
      publicVisible: true,
      onDutyNow: false,
      shifts: [],
      ...payload
    };
    const res = storageAdapter.updateItems(
      ENTITIES.PHARMACISTS,
      (prev) => [...prev, item],
      [],
      'CREATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Pharmacist',
        action: 'CREATE',
        entityId: item.pharmacistId,
        summary: `Added registered pharmacist ${item.name} (${item.regNo})`
      });
    }
    return { ok: res.ok, data: item };
  },

  update(pharmacistId, patch) {
    let updated = null;
    const res = storageAdapter.updateItems(
      ENTITIES.PHARMACISTS,
      (prev) =>
        prev.map((p) => {
          if (p.pharmacistId !== pharmacistId) return p;
          updated = { ...p, ...patch };
          return updated;
        }),
      [],
      'UPDATE'
    );
    if (res.ok && updated) {
      auditService.log({
        module: 'Pharmacist',
        action: 'UPDATE',
        entityId: pharmacistId,
        summary: `Updated profile for ${updated.name}`
      });
    }
    return { ok: res.ok, data: updated };
  },

  setPrimaryPublic(pharmacistId) {
    const res = storageAdapter.updateItems(
      ENTITIES.PHARMACISTS,
      (prev) =>
        prev.map((p) => ({
          ...p,
          isPrimaryPublic: p.pharmacistId === pharmacistId,
          publicVisible: p.pharmacistId === pharmacistId ? true : p.publicVisible
        })),
      [],
      'UPDATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Pharmacist',
        action: 'UPDATE',
        entityId: pharmacistId,
        summary: 'Updated primary displayed pharmacist'
      });
    }
    return { ok: res.ok };
  },

  toggleOnDuty(pharmacistId) {
    const staff = this.list().find((p) => p.pharmacistId === pharmacistId);
    if (!staff) return { ok: false };
    return this.update(pharmacistId, { onDutyNow: !staff.onDutyNow });
  },

  updateWeeklyRoster(matrixRows) {
    const shiftsById = new Map();
    for (const row of matrixRows) {
      for (const slot of SLOTS) {
        const pid = row[slot];
        if (!pid) continue;
        if (!shiftsById.has(pid)) shiftsById.set(pid, []);
        shiftsById.get(pid).push({ day: row.day, slot });
      }
    }
    const res = storageAdapter.updateItems(
      ENTITIES.PHARMACISTS,
      (prev) =>
        prev.map((p) => ({
          ...p,
          shifts: shiftsById.get(p.pharmacistId) || []
        })),
      [],
      'UPDATE'
    );
    if (res.ok) {
      auditService.log({
        module: 'Pharmacist',
        action: 'UPDATE',
        entityId: 'roster',
        summary: 'Synced weekly pharmacist duty roster to public website'
      });
    }
    return { ok: res.ok };
  },

  remove(pharmacistId) {
    const target = this.list().find((p) => p.pharmacistId === pharmacistId);
    const res = storageAdapter.updateItems(
      ENTITIES.PHARMACISTS,
      (prev) => prev.filter((p) => p.pharmacistId !== pharmacistId),
      [],
      'DELETE'
    );
    if (res.ok && target) {
      auditService.log({
        module: 'Pharmacist',
        action: 'DELETE',
        entityId: pharmacistId,
        summary: `Removed pharmacist ${target.name}`
      });
    }
    return { ok: res.ok };
  }
};
