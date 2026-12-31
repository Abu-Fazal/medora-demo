import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import {
  BellRing,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  MessageCircle,
  Phone,
  Pill,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X
} from 'lucide-react';
import { ENTITIES } from '../../core/config/constants';
import { formatDateDDMMMYYYY } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import { medicineService, patientCareService, storeService } from '../../services';
import {
  AdminStaggerGrid,
  AdminStaggerItem,
  MOTION_EASE,
  PageTransition,
  TextMaskReveal
} from '../../shared/animations';
import { Badge, Button, EmptyState, Modal, Tabs } from '../../shared/ui';
import RefillReminderModal from './components/RefillReminderModal';
import AddDispenseModal from './components/AddDispenseModal';

function cleanDigits(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

function urgencyBadgeVariant(urgency) {
  if (urgency === 'OVERDUE' || urgency === 'ENDS_TODAY' || urgency === 'ENDS_TOMORROW') {
    return 'terracotta';
  }
  if (urgency === 'DUE_SOON') return 'amber';
  return 'primary';
}

function aptStatusVariant(status) {
  if (status === 'CONFIRMED') return 'primary';
  if (status === 'COMPLETED') return 'cerulean';
  if (status === 'CANCELLED') return 'terracotta';
  return 'amber';
}

export default function AdminRefillsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'appointments' ? 'appointments' : 'refills';
  const [branchScope, setBranchScope] = useState('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [reminderRecord, setReminderRecord] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { allRefills, allAppointments, branches, activeBranch, medicines } = useServiceData(
    [
      ENTITIES.PATIENT_REFILLS,
      ENTITIES.APPOINTMENTS,
      ENTITIES.BRANCHES,
      ENTITIES.SETTINGS,
      ENTITIES.MEDICINES
    ],
    () => ({
      allRefills: patientCareService.listRefills(),
      allAppointments: patientCareService.listAppointments(),
      branches: storeService.listBranches(),
      activeBranch: storeService.getActiveBranch(),
      medicines: medicineService.listAdminMedicines()
    })
  );

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) setSearchQuery(qParam);
  }, [searchParams]);

  const resolvedBranchId =
    branchScope === 'ACTIVE' ? activeBranch?.branchId || 'ALL' : branchScope;

  const refills = useMemo(() => {
    if (!resolvedBranchId || resolvedBranchId === 'ALL') return allRefills;
    return allRefills.filter((r) => r.branchId === resolvedBranchId);
  }, [allRefills, resolvedBranchId]);

  const appointments = useMemo(() => {
    if (!resolvedBranchId || resolvedBranchId === 'ALL') return allAppointments;
    return allAppointments.filter((a) => (a.branchId || 'branch_gk2') === resolvedBranchId);
  }, [allAppointments, resolvedBranchId]);

  const summary = useMemo(() => {
    const overdue = refills.filter((r) => r.refillUrgency === 'OVERDUE').length;
    const tomorrowOrToday = refills.filter(
      (r) => r.refillUrgency === 'ENDS_TOMORROW' || r.refillUrgency === 'ENDS_TODAY'
    ).length;
    const dueSoon = refills.filter((r) => r.refillUrgency === 'DUE_SOON').length;
    const active = refills.filter((r) => r.refillUrgency === 'ACTIVE').length;
    const urgentList = refills.filter(
      (r) =>
        r.refillUrgency === 'OVERDUE' ||
        r.refillUrgency === 'ENDS_TODAY' ||
        r.refillUrgency === 'ENDS_TOMORROW'
    );
    return {
      total: refills.length,
      overdue,
      tomorrowOrToday,
      dueSoon,
      active,
      urgentCount: urgentList.length,
      urgentList
    };
  }, [refills]);

  const filteredRefills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return refills.filter((row) => {
      if (
        urgencyFilter === 'URGENT' &&
        row.refillUrgency !== 'OVERDUE' &&
        row.refillUrgency !== 'ENDS_TODAY' &&
        row.refillUrgency !== 'ENDS_TOMORROW'
      ) {
        return false;
      }
      if (
        urgencyFilter === 'TOMORROW' &&
        row.refillUrgency !== 'ENDS_TOMORROW' &&
        row.refillUrgency !== 'ENDS_TODAY'
      ) {
        return false;
      }
      if (urgencyFilter === 'OVERDUE' && row.refillUrgency !== 'OVERDUE') return false;
      if (urgencyFilter === 'DUE_SOON' && row.refillUrgency !== 'DUE_SOON') return false;
      if (urgencyFilter === 'ACTIVE' && row.refillUrgency !== 'ACTIVE') return false;

      if (!q) return true;
      return (
        String(row.customerName || '').toLowerCase().includes(q) ||
        String(row.phone || '').toLowerCase().includes(q) ||
        String(row.medicineName || '').toLowerCase().includes(q)
      );
    });
  }, [refills, urgencyFilter, searchQuery]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return appointments;
    return appointments.filter(
      (a) =>
        String(a.customerName || '').toLowerCase().includes(q) ||
        String(a.phone || '').toLowerCase().includes(q) ||
        String(a.pharmacistName || '').toLowerCase().includes(q) ||
        String(a.consultationType || '').toLowerCase().includes(q) ||
        String(a.reason || '').toLowerCase().includes(q)
    );
  }, [appointments, searchQuery]);

  const handleTabChange = (nextKey) => {
    setSearchParams(nextKey === 'refills' ? {} : { tab: nextKey }, { replace: true });
  };

  const handleSaveNewDispense = (payload) => {
    const res = patientCareService.createRefillOrder(payload);
    if (res.ok) {
      toast.success(
        `Logged ${payload.medicineName} (${payload.durationDays}d) for ${payload.customerName}`
      );
    }
  };

  const handleLogReminder = (refillId, details) => {
    patientCareService.logReminder(refillId, details);
  };

  const handleRenewCourse = (record) => {
    const res = patientCareService.markRefillRenewed(record.refillId, {
      durationDays: record.durationDays
    });
    if (res.ok) {
      toast.success(
        `Renewed ${record.medicineName} (${record.durationDays}d) for ${record.customerName}`
      );
    }
  };

  const handleOrderStatusChange = (record, nextStatus) => {
    const res = patientCareService.updateOrderStatus(record.refillId, nextStatus);
    if (res.ok) {
      toast.success(`${record.customerName}'s order marked ${nextStatus.replace(/_/g, ' ')}`);
    }
  };

  const handleExportReportCsv = () => {
    const header =
      'customerName,phone,medicineName,quantityDispensed,purchaseDate,durationDays,endDate,nextVisitDate,urgency,reminderSent';
    const rows = filteredRefills.map((r) =>
      [
        `"${String(r.customerName || '').replace(/"/g, '""')}"`,
        `"${String(r.phone || '').replace(/"/g, '""')}"`,
        `"${String(r.medicineName || '').replace(/"/g, '""')}"`,
        `"${String(r.quantityDispensed || '').replace(/"/g, '""')}"`,
        r.purchaseDate,
        r.durationDays,
        r.endDate,
        r.nextVisitDate,
        r.urgencyLabel,
        r.reminderSent ? 'Yes' : 'No'
      ].join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medora_patient_refill_report.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredRefills.length} patient refill records to CSV`);
  };

  const handleAppointmentStatus = (apt, nextStatus, defaultNote = '') => {
    const res = patientCareService.updateAppointment(apt.appointmentId, {
      status: nextStatus,
      staffNote: defaultNote || apt.staffNote
    });
    if (res.ok) {
      toast.success(`${apt.customerName}'s appointment marked ${nextStatus}`);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'refill') {
      patientCareService.deleteRefill(deleteTarget.id);
      toast.success(`Deleted refill record for ${deleteTarget.label}`);
    } else {
      patientCareService.deleteAppointment(deleteTarget.id);
      toast.success(`Deleted appointment for ${deleteTarget.label}`);
    }
    setDeleteTarget(null);
  };

  const pendingApts = appointments.filter((a) => a.status === 'PENDING').length;

  const tabs = [
    {
      key: 'refills',
      label: 'Daily Customer Refills & Reminders',
      icon: <Pill size={15} aria-hidden="true" />,
      count: refills.length
    },
    {
      key: 'appointments',
      label: 'Consultations & Appointments',
      icon: <CalendarDays size={15} aria-hidden="true" />,
      count: appointments.length
    }
  ];

  return (
    <PageTransition>
      <div className="w-full max-w-[1600px] mx-auto flex flex-col gap-5">
        {/* 1. Header & Actions */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="min-w-0">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-headline-lg leading-[1.18] font-bold tracking-[-0.025em] text-ink-charcoal">
                Patient Refill Reminders &amp; Appointments
              </h1>
            </TextMaskReveal>
            <p className="font-label text-label-md text-muted-slate mt-1">
              Track which medicine each customer bought, course end dates, next visit due &amp; call/message reminders
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 rounded border border-border-architectural bg-card-surface px-3 h-10">
              <Building2 size={14} className="text-primary shrink-0" aria-hidden="true" />
              <select
                aria-label="Filter patient records by branch"
                value={branchScope}
                onChange={(e) => setBranchScope(e.target.value)}
                className="bg-transparent border-0 font-label text-label-sm text-ink-charcoal focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Branches ({branches.length})</option>
                {activeBranch && (
                  <option value="ACTIVE">
                    Active: {activeBranch.shortName || activeBranch.name}
                  </option>
                )}
                {branches
                  .filter((b) => b.branchId !== activeBranch?.branchId)
                  .map((b) => (
                    <option key={b.branchId} value={b.branchId}>
                      {b.shortName || b.name}
                    </option>
                  ))}
              </select>
            </div>

            <Button variant="secondary" size="md" onClick={handleExportReportCsv}>
              <Download size={15} className="text-primary" aria-hidden="true" />
              <span>Export Refill Report</span>
            </Button>

            <Button variant="accent" size="md" onClick={() => setAddModalOpen(true)}>
              <Plus size={15} aria-hidden="true" />
              <span>Log Customer Dispense</span>
            </Button>
          </div>
        </div>

        {/* 2. Urgent Tomorrow / Overdue Reminder Alert Banner */}
        {summary.urgentCount > 0 && (
          <div className="rounded-lg border border-accent-terracotta/40 border-l-4 border-l-accent-terracotta-strong bg-terracotta-tint px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <BellRing
                size={18}
                className="text-accent-terracotta-strong shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="font-body text-body-sm text-on-terracotta-tint leading-snug">
                <strong>Daily Refill Reminder Alert:</strong>{' '}
                <span className="tabular-nums">
                  {summary.tomorrowOrToday} customer(s) have medicine finishing tomorrow/today
                  {summary.overdue > 0 ? ` and ${summary.overdue} overdue` : ''}.
                </span>{' '}
                ({summary.urgentList.map((u) => `${u.customerName} — ${u.medicineName}`).slice(0, 2).join('; ')})
              </p>
            </div>

            <Button
              variant="accent"
              size="sm"
              onClick={() => {
                handleTabChange('refills');
                setUrgencyFilter('URGENT');
              }}
            >
              View Urgent ({summary.urgentCount})
            </Button>
          </div>
        )}

        {/* 3. Internal Tabs */}
        <Tabs
          tabs={tabs}
          activeKey={activeTab}
          onChange={handleTabChange}
          layoutId="admin-refills-tabs"
          ariaLabel="Patient Refills and Appointments"
        />

        {/* TAB 1: DAILY CUSTOMER REFILLS & REMINDERS */}
        {activeTab === 'refills' && (
          <motion.div
            key="refills-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            className="flex flex-col gap-4"
          >
            {/* 5 Filter Cards */}
            <AdminStaggerGrid stagger={0.04} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { key: 'ALL', label: 'All Customers', count: summary.total, tone: 'stone' },
                { key: 'TOMORROW', label: 'Ends Tomorrow / Today', count: summary.tomorrowOrToday, tone: 'terracotta' },
                { key: 'OVERDUE', label: 'Overdue Refills', count: summary.overdue, tone: 'terracotta' },
                { key: 'DUE_SOON', label: 'Due in 2-3 Days', count: summary.dueSoon, tone: 'amber' },
                { key: 'ACTIVE', label: 'Active Courses', count: summary.active, tone: 'primary' }
              ].map((card) => {
                const active = urgencyFilter === card.key;
                return (
                  <AdminStaggerItem key={card.key} className="flex">
                    <button
                      type="button"
                      onClick={() => setUrgencyFilter(card.key)}
                      className={`adm-card adm-card-interactive adm-press w-full rounded-lg border p-3.5 text-left cursor-pointer ${
                        active
                          ? 'bg-forest-pine text-on-forest-pine border-forest-pine shadow-sm'
                          : 'bg-card-surface text-ink-charcoal border-border-architectural hover:bg-stone-surface hover:border-primary/40'
                      }`}
                    >
                      <span
                        className={`font-label text-[12px] block ${
                          active ? 'text-primary-tint' : 'text-muted-slate'
                        }`}
                      >
                        {card.label}
                      </span>
                      <span className="font-display text-[22px] font-bold tabular-nums mt-1 block">
                        {card.count}
                      </span>
                    </button>
                  </AdminStaggerItem>
                );
              })}
            </AdminStaggerGrid>

            {/* Search & Register Table */}
            <section className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-border-architectural bg-page-canvas/70 flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full sm:w-[300px]">
                  <Search
                    size={14}
                    className="text-muted-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search customer, phone, or medicine..."
                    aria-label="Search customer refill records"
                    className="w-full rounded border border-border-architectural bg-card-surface pl-8 pr-7 py-1.5 font-body text-body-sm text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-transparent border-0 text-muted-slate hover:text-ink-charcoal cursor-pointer p-0.5"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <span className="font-label text-label-sm text-muted-slate tabular-nums">
                  Showing {filteredRefills.length} of {refills.length} customer record(s)
                </span>
              </div>

              {filteredRefills.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={<Pill size={24} />}
                    title="No customer refill records match"
                    description="Clear filters or log a new customer medicine dispense."
                    actionLabel="Reset Refill Filters"
                    onAction={() => {
                      setUrgencyFilter('ALL');
                      setSearchQuery('');
                    }}
                  />
                </div>
              ) : (
                <>
                  {/* Desktop High-Density Table */}
                  <div className="hidden xl:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
                          <th scope="col" className="py-2.5 px-3.5 font-semibold">
                            Customer &amp; Phone
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 font-semibold">
                            Medicine Taken &amp; Qty
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 font-semibold">
                            Taken On
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 font-semibold text-center">
                            Duration
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 font-semibold">
                            Ends On
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 font-semibold">
                            Next Visit Due
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 font-semibold">
                            Status
                          </th>
                          <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                            Call / Message / Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal">
                        {filteredRefills.map((row) => {
                          const isUrgent =
                            row.refillUrgency === 'OVERDUE' ||
                            row.refillUrgency === 'ENDS_TODAY' ||
                            row.refillUrgency === 'ENDS_TOMORROW';
                          const digits = cleanDigits(row.phone);

                          return (
                            <tr
                              key={row.refillId}
                              className={`adm-row ${
                                isUrgent
                                  ? 'bg-terracotta-tint/20 hover:bg-terracotta-tint/35'
                                  : ''
                              }`}
                            >
                              <td className="py-3 px-3.5">
                                <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                                  {row.customerName}
                                </span>
                                <span className="font-label text-[12px] text-muted-slate tabular-nums">
                                  {row.phone}
                                </span>
                              </td>
                              <td className="py-3 px-3.5 max-w-[260px]">
                                <span className="font-label text-label-sm font-semibold text-ink-charcoal block truncate">
                                  {row.medicineName}
                                </span>
                                <span className="font-body text-[12px] text-muted-slate block truncate">
                                  {row.quantityDispensed} · {row.dosageSchedule}
                                </span>
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap font-label text-[12px] tabular-nums">
                                {formatDateDDMMMYYYY(row.purchaseDate)}
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap text-center font-label text-[12px] font-semibold tabular-nums">
                                {row.durationDays}d
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap font-label text-[12px] font-semibold text-accent-terracotta-strong tabular-nums">
                                {formatDateDDMMMYYYY(row.endDate)}
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap font-label text-[12px] font-semibold text-primary tabular-nums">
                                {formatDateDDMMMYYYY(row.nextVisitDate)}
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap">
                                <div className="flex flex-col gap-1 items-start">
                                  <Badge variant={urgencyBadgeVariant(row.refillUrgency)} dot={isUrgent}>
                                    {row.urgencyLabel}
                                  </Badge>
                                  <select
                                    aria-label={`Order status for ${row.customerName}`}
                                    value={row.orderStatus || 'DISPENSED'}
                                    onChange={(e) => handleOrderStatusChange(row, e.target.value)}
                                    className="rounded border border-border-architectural bg-card-surface px-1.5 py-0.5 font-label text-[11px] text-ink-charcoal cursor-pointer"
                                  >
                                    <option value="ORDERED">Ordered</option>
                                    <option value="READY_FOR_PICKUP">Ready Pickup</option>
                                    <option value="DISPENSED">Dispensed</option>
                                  </select>
                                  {row.reminderSent && (
                                    <span className="font-label text-[10px] text-primary font-semibold">
                                      Reminded ({row.lastReminderChannel})
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <a
                                    href={`tel:+${digits}`}
                                    onClick={() =>
                                      patientCareService.logReminder(row.refillId, {
                                        channel: 'CALL'
                                      })
                                    }
                                    title={`Call ${row.customerName}`}
                                    className="adm-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface hover:border-primary/40 font-label text-[12px] font-semibold text-ink-charcoal"
                                  >
                                    <Phone size={13} className="text-primary" aria-hidden="true" />
                                    <span>Call</span>
                                  </a>

                                  <Button
                                    variant={isUrgent ? 'accent' : 'primary'}
                                    size="sm"
                                    onClick={() => setReminderRecord(row)}
                                  >
                                    <MessageCircle size={13} aria-hidden="true" />
                                    <span>Message</span>
                                  </Button>

                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    title="Mark refill dispensed & start fresh cycle"
                                    onClick={() => handleRenewCourse(row)}
                                  >
                                    <RefreshCw size={13} aria-hidden="true" />
                                    <span>Renew</span>
                                  </Button>

                                  <button
                                    type="button"
                                    aria-label={`Delete ${row.customerName} refill`}
                                    onClick={() =>
                                      setDeleteTarget({
                                        type: 'refill',
                                        id: row.refillId,
                                        label: row.customerName
                                      })
                                    }
                                    className="adm-press p-1.5 rounded border border-border-architectural bg-card-surface hover:bg-terracotta-tint text-muted-slate hover:text-accent-terracotta-strong cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile / Tablet Stacked Cards */}
                  <div className="xl:hidden divide-y divide-border-architectural">
                    {filteredRefills.map((row) => {
                      const digits = cleanDigits(row.phone);
                      const isUrgent =
                        row.refillUrgency === 'OVERDUE' ||
                        row.refillUrgency === 'ENDS_TODAY' ||
                        row.refillUrgency === 'ENDS_TOMORROW';
                      return (
                        <div key={row.refillId} className="adm-row p-4 flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                                {row.customerName}
                              </span>
                              <span className="font-label text-[12px] text-muted-slate tabular-nums">
                                {row.phone}
                              </span>
                            </div>
                            <Badge variant={urgencyBadgeVariant(row.refillUrgency)} dot={isUrgent}>
                              {row.urgencyLabel}
                            </Badge>
                          </div>

                          <div>
                            <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
                              {row.medicineName}
                            </span>
                            <span className="font-body text-[12px] text-muted-slate">
                              {row.quantityDispensed} · {row.dosageSchedule}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-page-canvas border border-border-architectural rounded p-2.5 font-label text-[11px] tabular-nums">
                            <div>
                              <span className="text-muted-slate block">Taken On</span>
                              <strong>{formatDateDDMMMYYYY(row.purchaseDate)}</strong>
                            </div>
                            <div>
                              <span className="text-muted-slate block">Duration</span>
                              <strong>{row.durationDays} Days</strong>
                            </div>
                            <div>
                              <span className="text-muted-slate block">Ends On</span>
                              <strong className="text-accent-terracotta-strong">
                                {formatDateDDMMMYYYY(row.endDate)}
                              </strong>
                            </div>
                            <div>
                              <span className="text-muted-slate block">Visit Due</span>
                              <strong className="text-primary">
                                {formatDateDDMMMYYYY(row.nextVisitDate)}
                              </strong>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`tel:+${digits}`}
                              className="adm-press inline-flex items-center gap-1 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:border-primary/40 font-label text-[12px] font-semibold text-ink-charcoal"
                            >
                              <Phone size={13} className="text-primary" />
                              <span>Call</span>
                            </a>
                            <Button
                              variant={isUrgent ? 'accent' : 'primary'}
                              size="sm"
                              onClick={() => setReminderRecord(row)}
                            >
                              <MessageCircle size={13} />
                              <span>Message</span>
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleRenewCourse(row)}
                            >
                              <RefreshCw size={13} />
                              <span>Renew</span>
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          </motion.div>
        )}

        {/* TAB 2: PATIENT CONSULTATIONS & APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <motion.section
            key="appointments-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-border-architectural bg-page-canvas/70 flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-[300px]">
                <Search
                  size={14}
                  className="text-muted-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search patient, pharmacist, reason..."
                  className="w-full rounded border border-border-architectural bg-card-surface pl-8 pr-7 py-1.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
                />
              </div>

              <Badge variant={pendingApts > 0 ? 'amber' : 'primary'} tabular>
                {pendingApts} Pending Approval
              </Badge>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<CalendarDays size={24} />}
                  title="No appointments found"
                  description="Patient bookings from the User Portal appear here in real time."
                />
              </div>
            ) : (
              <div className="divide-y divide-border-architectural">
                {filteredAppointments.map((apt) => {
                  const digits = cleanDigits(apt.phone);
                  const waLink = `https://wa.me/${digits}?text=${encodeURIComponent(
                    `Namaste ${apt.customerName} ji, Medora Pharmacy se aapka ${apt.consultationType} (${formatDateDDMMMYYYY(apt.date)} at ${apt.timeSlot}) with ${apt.pharmacistName} confirm ho gaya hai.`
                  )}`;

                  return (
                    <div
                      key={apt.appointmentId}
                      className="adm-row p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-headline-sm text-ink-charcoal">
                            {apt.customerName}
                          </span>
                          <Badge variant={aptStatusVariant(apt.status)}>{apt.status}</Badge>
                          <Badge variant="stone">{apt.consultationType}</Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 font-label text-[12px] text-muted-slate tabular-nums">
                          <span>{apt.phone}</span>
                          <span>·</span>
                          <span className="text-primary font-semibold">{apt.pharmacistName}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={12} />
                            {formatDateDDMMMYYYY(apt.date)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            {apt.timeSlot}
                          </span>
                        </div>

                        <p className="font-body text-body-sm text-ink-charcoal">{apt.reason}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={`tel:+${digits}`}
                          className="adm-press inline-flex items-center gap-1 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface hover:border-primary/40 font-label text-[12px] font-semibold text-ink-charcoal"
                        >
                          <Phone size={13} className="text-primary" />
                          <span>Call</span>
                        </a>
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noreferrer"
                          className="adm-press inline-flex items-center gap-1 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface hover:border-primary/40 font-label text-[12px] font-semibold text-ink-charcoal"
                        >
                          <MessageCircle size={13} className="text-primary" />
                          <span>WhatsApp</span>
                        </a>
                        {apt.status === 'PENDING' && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              handleAppointmentStatus(
                                apt,
                                'CONFIRMED',
                                `Slot confirmed with ${apt.pharmacistName}.`
                              )
                            }
                          >
                            <CheckCircle2 size={13} />
                            <span>Confirm</span>
                          </Button>
                        )}
                        {apt.status === 'CONFIRMED' && (
                          <Button
                            variant="accent"
                            size="sm"
                            onClick={() =>
                              handleAppointmentStatus(
                                apt,
                                'COMPLETED',
                                'Consultation completed & dosage reviewed.'
                              )
                            }
                          >
                            Mark Completed
                          </Button>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete ${apt.customerName} appointment`}
                          onClick={() =>
                            setDeleteTarget({
                              type: 'appointment',
                              id: apt.appointmentId,
                              label: apt.customerName
                            })
                          }
                          className="adm-press p-1.5 rounded border border-border-architectural bg-card-surface hover:bg-terracotta-tint text-muted-slate hover:text-accent-terracotta-strong cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.section>
        )}

        {/* Modals */}
        <RefillReminderModal
          record={reminderRecord}
          onClose={() => setReminderRecord(null)}
          onLogReminder={handleLogReminder}
        />

        <AddDispenseModal
          open={addModalOpen}
          medicines={medicines}
          activeBranch={activeBranch}
          onClose={() => setAddModalOpen(false)}
          onSave={handleSaveNewDispense}
        />

        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Patient Record?"
          description={`Remove record for "${deleteTarget?.label}" permanently?`}
          maxWidth={420}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete
              </Button>
            </>
          }
        >
          <p className="font-body text-body-sm text-muted-slate">
            This action removes the entry from local browser demo storage.
          </p>
        </Modal>
      </div>
    </PageTransition>
  );
}
