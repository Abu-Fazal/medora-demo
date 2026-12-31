import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import {
  BellRing,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileUp,
  LogOut,
  Pill,
  RefreshCw,
  ShoppingBag,
  Stethoscope,
  UserRound
} from 'lucide-react';
import { DEMO_REFERENCE_DATE, ENTITIES } from '../../core/config/constants';
import { PUBLIC_ROUTES } from '../../core/config/routes';
import { formatDateDDMMMYYYY, formatINR } from '../../core/utils/formatters';
import { useServiceData } from '../../hooks/useStoreSubscription';
import {
  authService,
  medicineService,
  patientCareService,
  pharmacistService,
  storeService
} from '../../services';
import { addDaysYMD } from '../../services/patientCare.service';
import {
  CardReveal,
  CropTextReveal,
  MOTION_EASE,
  PageTransition,
  ScrollStaggerGroup
} from '../../shared/animations';
import { Badge, Button, EmptyState, Tabs } from '../../shared/ui';

const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '02:30 PM',
  '04:00 PM',
  '05:30 PM',
  '07:00 PM'
];

const CONSULTATION_TYPES = [
  'In-Store Consultation',
  'Phone Consultation',
  'Chronic Med Review',
  'Rx Dosage Guidance'
];

const DURATION_PRESETS = [7, 14, 15, 30, 45, 60];

function urgencyBadgeMeta(urgency) {
  if (urgency === 'OVERDUE') return { variant: 'terracotta', label: 'Refill Overdue' };
  if (urgency === 'ENDS_TODAY') return { variant: 'terracotta', label: 'Ends Today' };
  if (urgency === 'ENDS_TOMORROW') return { variant: 'terracotta', label: 'Ends Tomorrow' };
  if (urgency === 'DUE_SOON') return { variant: 'amber', label: 'Due Soon' };
  return { variant: 'primary', label: 'Active Course' };
}

function appointmentStatusVariant(status) {
  if (status === 'CONFIRMED') return 'primary';
  if (status === 'COMPLETED') return 'cerulean';
  if (status === 'CANCELLED') return 'terracotta';
  return 'amber';
}

export default function PatientPortalPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = ['refills', 'order', 'appointments'].includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'refills';

  const { userSession, branch, medicines, pharmacists, allRefills, allAppointments } = useServiceData(
    [
      ENTITIES.USER_SESSION,
      ENTITIES.BRANCHES,
      ENTITIES.SETTINGS,
      ENTITIES.MEDICINES,
      ENTITIES.BATCHES,
      ENTITIES.PRICING,
      ENTITIES.PHARMACISTS,
      ENTITIES.PATIENT_REFILLS,
      ENTITIES.APPOINTMENTS
    ],
    () => ({
      userSession: authService.getUserSession(),
      branch: storeService.getActiveBranch(),
      medicines: medicineService.listPublicMedicines(),
      pharmacists: pharmacistService.listPublic(),
      allRefills: patientCareService.listRefills(),
      allAppointments: patientCareService.listAppointments()
    })
  );

  useEffect(() => {
    if (!userSession?.authenticated) {
      navigate(PUBLIC_ROUTES.LOGIN, { replace: true });
    }
  }, [userSession, navigate]);

  const user = userSession?.user;

  const myRefills = useMemo(() => {
    if (!user) return [];
    const emailLower = String(user.email || '').toLowerCase();
    return allRefills.filter(
      (r) => r.customerId === user.userId || String(r.email || '').toLowerCase() === emailLower
    );
  }, [allRefills, user]);

  const myAppointments = useMemo(() => {
    if (!user) return [];
    const emailLower = String(user.email || '').toLowerCase();
    return allAppointments.filter(
      (a) => a.customerId === user.userId || String(a.email || '').toLowerCase() === emailLower
    );
  }, [allAppointments, user]);

  const activeReminders = useMemo(
    () => myRefills.filter((r) => r.daysLeft <= 3 || r.reminderSent),
    [myRefills]
  );

  // Order Medicine Form State
  const [orderForm, setOrderForm] = useState({
    medicineId: '',
    packs: '1',
    durationDays: '15',
    dosageSchedule: '1 tablet daily after meals',
    fulfillmentType: 'Counter Pickup',
    rxFileName: ''
  });

  useEffect(() => {
    if (!orderForm.medicineId && medicines[0]?.medicineId) {
      setOrderForm((prev) => ({ ...prev, medicineId: medicines[0].medicineId }));
    }
  }, [medicines, orderForm.medicineId]);

  const selectedMed = useMemo(
    () => medicines.find((m) => m.medicineId === orderForm.medicineId) || medicines[0] || null,
    [medicines, orderForm.medicineId]
  );

  const previewEndDate = addDaysYMD(DEMO_REFERENCE_DATE, Number(orderForm.durationDays) || 15);
  const previewVisitDate = addDaysYMD(previewEndDate, -1);

  // Appointment Form State
  const [aptForm, setAptForm] = useState({
    pharmacistId: '',
    consultationType: CONSULTATION_TYPES[0],
    date: '2026-12-31',
    timeSlot: TIME_SLOTS[1],
    reason: ''
  });

  useEffect(() => {
    if (!aptForm.pharmacistId && pharmacists[0]?.pharmacistId) {
      setAptForm((prev) => ({ ...prev, pharmacistId: pharmacists[0].pharmacistId }));
    }
  }, [pharmacists, aptForm.pharmacistId]);

  if (!userSession?.authenticated || !user) {
    return null;
  }

  const handleTabChange = (nextKey) => {
    setSearchParams(nextKey === 'refills' ? {} : { tab: nextKey }, { replace: true });
  };

  const handlePlaceMedicineOrder = (e) => {
    e.preventDefault();
    if (!selectedMed) return;
    const days = Math.max(1, Number(orderForm.durationDays) || 15);
    const res = patientCareService.createRefillOrder({
      customerId: user.userId,
      customerName: user.name,
      phone: user.phone,
      email: user.email,
      branchId: branch?.branchId || 'branch_gk2',
      medicineId: selectedMed.medicineId,
      medicineName: selectedMed.name,
      dosageSchedule: orderForm.dosageSchedule.trim() || 'As directed by physician',
      quantityDispensed: `${orderForm.packs} Pack (${selectedMed.packSize})`,
      purchaseDate: DEMO_REFERENCE_DATE,
      durationDays: days,
      fulfillmentType: orderForm.fulfillmentType,
      orderStatus: 'ORDERED',
      rxFileName: orderForm.rxFileName
    });

    if (res.ok) {
      toast.success(
        `Ordered ${selectedMed.name} (${days}-day course). Tracked for refill reminders!`
      );
      setOrderForm((prev) => ({ ...prev, packs: '1', rxFileName: '' }));
      handleTabChange('refills');
    }
  };

  const handleQuickReorder = (record) => {
    const res = patientCareService.createRefillOrder({
      customerId: user.userId,
      customerName: user.name,
      phone: user.phone,
      email: user.email,
      branchId: record.branchId || branch?.branchId || 'branch_gk2',
      medicineId: record.medicineId,
      medicineName: record.medicineName,
      dosageSchedule: record.dosageSchedule,
      quantityDispensed: record.quantityDispensed,
      purchaseDate: DEMO_REFERENCE_DATE,
      durationDays: record.durationDays,
      fulfillmentType: record.fulfillmentType || 'Counter Pickup',
      orderStatus: 'ORDERED',
      rxFileName: record.rxFileName || ''
    });
    if (res.ok) {
      toast.success(`Refill order placed for ${record.medicineName} (${record.durationDays} days).`);
    }
  };

  const handleBookAppointment = (e) => {
    e.preventDefault();
    if (!aptForm.reason.trim() || aptForm.reason.trim().length < 6) {
      toast.error('Please briefly describe your consultation query or symptoms.');
      return;
    }
    const chosenPh =
      pharmacists.find((p) => p.pharmacistId === aptForm.pharmacistId) || pharmacists[0];
    const res = patientCareService.createAppointment({
      customerId: user.userId,
      customerName: user.name,
      phone: user.phone,
      email: user.email,
      branchId: branch?.branchId || 'branch_gk2',
      pharmacistId: chosenPh?.pharmacistId || 'ph_verma',
      pharmacistName: chosenPh?.name || 'Dr. R. K. Verma',
      consultationType: aptForm.consultationType,
      date: aptForm.date,
      timeSlot: aptForm.timeSlot,
      reason: aptForm.reason.trim()
    });
    if (res.ok) {
      toast.success(
        `Appointment requested with ${chosenPh?.name || 'Pharmacist'} on ${formatDateDDMMMYYYY(aptForm.date)} at ${aptForm.timeSlot}.`
      );
      setAptForm((prev) => ({ ...prev, reason: '' }));
    }
  };

  const handleCancelAppointment = (apt) => {
    const res = patientCareService.updateAppointment(apt.appointmentId, {
      status: 'CANCELLED',
      staffNote: 'Cancelled by patient via portal'
    });
    if (res.ok) {
      toast.success('Appointment cancelled.');
    }
  };

  const handleSignOut = () => {
    authService.logoutUser();
    toast.success('Signed out of Patient Portal');
    navigate(PUBLIC_ROUTES.HOME);
  };

  const tabs = [
    {
      key: 'refills',
      label: 'My Medicines & Refills',
      icon: <Pill size={15} aria-hidden="true" />,
      count: myRefills.length
    },
    {
      key: 'order',
      label: 'Order Medicine',
      icon: <ShoppingBag size={15} aria-hidden="true" />
    },
    {
      key: 'appointments',
      label: 'Book Consultation',
      icon: <CalendarDays size={15} aria-hidden="true" />,
      count: myAppointments.length
    }
  ];

  return (
    <PageTransition>
      <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-12 py-8 lg:py-12 flex flex-col gap-6">
        {/* 1. Patient Identity Header */}
        <CardReveal immediate y={28} duration={1.3}>
          <div className="bg-forest-pine text-on-forest-pine rounded-xl p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <span className="w-12 h-12 rounded-xl bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                <UserRound size={22} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="font-label text-label-sm text-primary-tint block">
                  Medora Patient Account · {branch?.shortName || 'Greater Kailash II (Main)'}
                </span>
                <CropTextReveal
                  as="h1"
                  immediate
                  delay={0.08}
                  text={user.name || 'Patient'}
                  className="font-display text-[24px] sm:text-headline-lg text-on-forest-pine leading-tight truncate"
                />
                <span className="font-label text-label-sm text-primary-tint tabular-nums block mt-0.5">
                  {user.phone} · {user.email}
                </span>
              </div>
            </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button variant="accent" size="sm" onClick={() => handleTabChange('order')}>
              <ShoppingBag size={14} aria-hidden="true" />
              <span>Order Medicine</span>
            </Button>
            <Button variant="primary" size="sm" onClick={() => handleTabChange('appointments')}>
              <Stethoscope size={14} aria-hidden="true" />
              <span>Book Consultation</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSignOut}>
              <LogOut size={14} aria-hidden="true" />
              <span>Sign Out</span>
            </Button>
          </div>
          </div>
        </CardReveal>

        {/* 2. Pharmacist Refill Alerts Banner (Shows Admin reminders & upcoming finishes) */}
        {activeReminders.length > 0 && (
          <CardReveal immediate delay={0.14} y={24} duration={1.2}>
            <div className="rounded-xl border border-amber-turmeric/40 bg-amber-tint px-4 sm:px-5 py-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2 font-label text-label-md font-semibold text-on-amber-tint">
                <BellRing
                  size={17}
                  className="text-amber-turmeric shrink-0 animate-pulse"
                  aria-hidden="true"
                />
                <span>Pharmacist Refill Reminders ({activeReminders.length})</span>
              </div>
              <div className="flex flex-col gap-2">
                {activeReminders.slice(0, 2).map((rem) => (
                  <div
                    key={rem.refillId}
                    className="cb-bento-card rounded-lg bg-card-surface border border-border-architectural hover:border-amber-turmeric/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                  >
                  <div className="min-w-0 flex-1">
                    <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
                      {rem.medicineName} ·{' '}
                      <span className="text-accent-terracotta-strong tabular-nums">
                        Ends {formatDateDDMMMYYYY(rem.endDate)} ({rem.urgencyLabel})
                      </span>
                    </span>
                    <span className="font-body text-[12px] text-muted-slate block mt-0.5">
                      {rem.lastReminderMessage ||
                        `Suggested counter visit date: ${formatDateDDMMMYYYY(rem.nextVisitDate)}.`}
                    </span>
                  </div>
                  <Button variant="accent" size="sm" onClick={() => handleQuickReorder(rem)}>
                    <RefreshCw size={13} aria-hidden="true" />
                    <span>Reorder Refill</span>
                  </Button>
                </div>
              ))}
            </div>
          </div>
          </CardReveal>
        )}

        {/* 3. Portal Tabs */}
        <Tabs
          tabs={tabs}
          activeKey={activeTab}
          onChange={handleTabChange}
          layoutId="patient-portal-tabs"
          ariaLabel="Patient Portal Sections"
        />

        {/* TAB 1: MY MEDICINES & REFILL TRACKER */}
        {activeTab === 'refills' && (
          <motion.div
            key="refills"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: MOTION_EASE }}
            className="flex flex-col gap-4"
          >
            {myRefills.length === 0 ? (
              <div className="bg-card-surface border border-border-architectural rounded-xl p-8">
                <EmptyState
                  icon={<Pill size={24} />}
                  title="No medicine orders yet"
                  description="Place your first medicine order to track course duration, end dates, and automatic refill reminders."
                  actionLabel="Order Medicine Now"
                  onAction={() => handleTabChange('order')}
                />
              </div>
            ) : (
              <ScrollStaggerGroup
                selector=".patient-refill-card"
                y={40}
                duration={1.35}
                stagger={0.09}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {myRefills.map((item) => {
                  const urg = urgencyBadgeMeta(item.refillUrgency);
                  return (
                    <article
                      key={item.refillId}
                      className="patient-refill-card cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h2 className="font-display text-headline-sm text-ink-charcoal">
                              {item.medicineName}
                            </h2>
                            <span className="font-body text-body-sm text-muted-slate">
                              {item.quantityDispensed} · {item.dosageSchedule}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={urg.variant} dot>
                              {item.urgencyLabel}
                            </Badge>
                            <Badge variant="stone">{item.orderStatus.replace(/_/g, ' ')}</Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-page-canvas border border-border-architectural rounded-lg p-3 font-label text-[12px] tabular-nums">
                          <div>
                            <span className="text-muted-slate block text-[11px]">Taken On</span>
                            <strong className="text-ink-charcoal">
                              {formatDateDDMMMYYYY(item.purchaseDate)}
                            </strong>
                          </div>
                          <div>
                            <span className="text-muted-slate block text-[11px]">Duration</span>
                            <strong className="text-ink-charcoal">{item.durationDays} Days</strong>
                          </div>
                          <div>
                            <span className="text-muted-slate block text-[11px]">Ends On</span>
                            <strong className="text-accent-terracotta-strong">
                              {formatDateDDMMMYYYY(item.endDate)}
                            </strong>
                          </div>
                          <div>
                            <span className="text-muted-slate block text-[11px]">Visit Due</span>
                            <strong className="text-primary">
                              {formatDateDDMMMYYYY(item.nextVisitDate)}
                            </strong>
                          </div>
                        </div>

                        {item.lastReminderMessage && (
                          <div className="rounded-lg bg-primary-tint/50 border border-primary/25 px-3 py-2 font-body text-[12px] text-on-primary-tint">
                            <strong>Pharmacy Note:</strong> {item.lastReminderMessage}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-architectural">
                        <span className="font-label text-[12px] text-muted-slate">
                          {item.fulfillmentType}
                        </span>
                        <div className="flex items-center gap-2">
                          {item.medicineId && (
                            <Button
                              as={Link}
                              to={`/medicines/${item.medicineId}`}
                              variant="secondary"
                              size="sm"
                            >
                              View Details
                            </Button>
                          )}
                          <Button
                            variant="accent"
                            size="sm"
                            onClick={() => handleQuickReorder(item)}
                          >
                            <RefreshCw size={13} aria-hidden="true" />
                            <span>Reorder Refill</span>
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </ScrollStaggerGroup>
            )}
          </motion.div>
        )}

        {/* TAB 2: ORDER MEDICINE FORM */}
        {activeTab === 'order' && (
          <motion.div
            key="order"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: MOTION_EASE }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <form
              onSubmit={handlePlaceMedicineOrder}
              className="lg:col-span-7 bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 flex flex-col gap-4"
            >
              <div className="pb-3 border-b border-border-architectural">
                <h2 className="font-display text-headline-sm text-ink-charcoal">
                  Order Medicine &amp; Set Course Duration
                </h2>
                <p className="font-body text-body-sm text-muted-slate mt-0.5">
                  We calculate your course end date automatically and remind you before stock runs out.
                </p>
              </div>

              <div>
                <label
                  htmlFor="ord-med"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Select Medicine *
                </label>
                <select
                  id="ord-med"
                  value={orderForm.medicineId}
                  onChange={(e) => setOrderForm((p) => ({ ...p, medicineId: e.target.value }))}
                  className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
                >
                  {medicines.map((m) => (
                    <option key={m.medicineId} value={m.medicineId}>
                      {m.name} ({m.packSize}) · {formatINR(m.consumerSellingPrice || m.mrp)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ord-packs"
                    className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                  >
                    Quantity (Packs)
                  </label>
                  <input
                    id="ord-packs"
                    type="number"
                    min="1"
                    max="10"
                    value={orderForm.packs}
                    onChange={(e) => setOrderForm((p) => ({ ...p, packs: e.target.value }))}
                    className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ord-days"
                    className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                  >
                    Course Duration (Days) *
                  </label>
                  <input
                    id="ord-days"
                    type="number"
                    min="1"
                    max="180"
                    value={orderForm.durationDays}
                    onChange={(e) => setOrderForm((p) => ({ ...p, durationDays: e.target.value }))}
                    className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {DURATION_PRESETS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setOrderForm((p) => ({ ...p, durationDays: String(d) }))}
                    className={`adm-press px-2.5 py-1 rounded-full border font-label text-[11px] font-semibold cursor-pointer tabular-nums ${
                      Number(orderForm.durationDays) === d
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-stone-surface text-ink-charcoal border-border-architectural hover:bg-primary-tint'
                    }`}
                  >
                    {d} Days
                  </button>
                ))}
              </div>

              <div>
                <label
                  htmlFor="ord-dosage"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Dosage Schedule
                </label>
                <input
                  id="ord-dosage"
                  type="text"
                  value={orderForm.dosageSchedule}
                  onChange={(e) => setOrderForm((p) => ({ ...p, dosageSchedule: e.target.value }))}
                  placeholder="e.g. 1 tablet twice daily after meals"
                  className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {['Counter Pickup', '45-Min Local Dispatch'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setOrderForm((p) => ({ ...p, fulfillmentType: mode }))}
                    className={`adm-press p-3 rounded-lg border font-label text-label-sm font-semibold text-left cursor-pointer ${
                      orderForm.fulfillmentType === mode
                        ? 'bg-primary-tint border-primary text-on-primary-tint'
                        : 'bg-page-canvas border-border-architectural text-ink-charcoal hover:bg-stone-surface'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-stone-surface border border-border-architectural font-label text-label-sm text-ink-charcoal w-fit cursor-pointer hover:bg-primary-tint">
                <FileUp size={15} className="text-primary" aria-hidden="true" />
                <span>
                  {orderForm.rxFileName
                    ? `Rx Attached: ${orderForm.rxFileName}`
                    : 'Attach Prescription (Optional JPG / PNG / PDF)'}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setOrderForm((p) => ({ ...p, rxFileName: file.name }));
                  }}
                />
              </label>

              <Button type="submit" variant="accent" size="lg" className="w-full sm:w-fit">
                <ShoppingBag size={16} aria-hidden="true" />
                <span>Confirm Medicine Order</span>
              </Button>
            </form>

            {/* Right: Live Auto-Calculated Refill Schedule Card */}
            <aside className="cb-bento-card lg:col-span-5 bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 flex flex-col gap-4">
              <span className="font-label text-label-sm font-semibold text-primary">
                Auto-Tracked Refill Schedule Preview
              </span>
              {selectedMed && (
                <div className="rounded-lg bg-page-canvas border border-border-architectural p-4 flex flex-col gap-2">
                  <span className="font-display text-headline-sm text-ink-charcoal">
                    {selectedMed.name}
                  </span>
                  <span className="font-body text-body-sm text-muted-slate">
                    {selectedMed.genericName} · {selectedMed.packSize}
                  </span>
                  <div className="flex items-center justify-between pt-2 border-t border-border-architectural font-label text-label-md tabular-nums">
                    <span className="text-muted-slate">Estimated Total</span>
                    <strong className="text-ink-charcoal">
                      {formatINR(
                        (selectedMed.consumerSellingPrice || selectedMed.mrp) *
                          Math.max(1, Number(orderForm.packs) || 1)
                      )}
                    </strong>
                  </div>
                </div>
              )}

              <div className="rounded-lg bg-primary-tint/45 border border-primary/25 p-4 flex flex-col gap-2 font-label text-label-sm tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-muted-slate">Course Start Date</span>
                  <strong className="text-ink-charcoal">
                    {formatDateDDMMMYYYY(DEMO_REFERENCE_DATE)}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-slate">Medicine Finishes On</span>
                  <strong className="text-accent-terracotta-strong">
                    {formatDateDDMMMYYYY(previewEndDate)}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-slate">Refill Reminder &amp; Visit Due</span>
                  <strong className="text-primary">{formatDateDDMMMYYYY(previewVisitDate)}</strong>
                </div>
              </div>

              <p className="font-body text-[12px] text-muted-slate leading-relaxed">
                Our pharmacy admin receives an automatic alert 1 day before your course finishes so
                your pharmacist can confirm stock or call/WhatsApp you in time.
              </p>
            </aside>
          </motion.div>
        )}

        {/* TAB 3: BOOK CONSULTATION / APPOINTMENT */}
        {activeTab === 'appointments' && (
          <motion.div
            key="appointments"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: MOTION_EASE }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <form
              onSubmit={handleBookAppointment}
              className="lg:col-span-6 bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 flex flex-col gap-4"
            >
              <div className="pb-3 border-b border-border-architectural">
                <h2 className="font-display text-headline-sm text-ink-charcoal">
                  Book Pharmacist Consultation
                </h2>
                <p className="font-body text-body-sm text-muted-slate mt-0.5">
                  Reserve a 1-on-1 slot for dosage guidance, substitute review, or chronic refills.
                </p>
              </div>

              <div>
                <label
                  htmlFor="apt-ph"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Choose Registered Pharmacist
                </label>
                <select
                  id="apt-ph"
                  value={aptForm.pharmacistId}
                  onChange={(e) => setAptForm((p) => ({ ...p, pharmacistId: e.target.value }))}
                  className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
                >
                  {pharmacists.map((ph) => (
                    <option key={ph.pharmacistId} value={ph.pharmacistId}>
                      {ph.name} · {ph.qualification}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="apt-type"
                    className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                  >
                    Consultation Type
                  </label>
                  <select
                    id="apt-type"
                    value={aptForm.consultationType}
                    onChange={(e) =>
                      setAptForm((p) => ({ ...p, consultationType: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm focus:outline-none focus:border-primary"
                  >
                    {CONSULTATION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="apt-date"
                    className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="apt-date"
                    type="date"
                    value={aptForm.date}
                    onChange={(e) => setAptForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <span className="block font-label text-label-sm font-medium text-ink-charcoal mb-1.5">
                  Select Time Slot
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setAptForm((p) => ({ ...p, timeSlot: slot }))}
                      className={`adm-press py-2 px-2 rounded border font-label text-[12px] font-semibold tabular-nums cursor-pointer ${
                        aptForm.timeSlot === slot
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-page-canvas text-ink-charcoal border-border-architectural hover:bg-stone-surface'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="apt-reason"
                  className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
                >
                  Medicine Query / Reason for Consultation *
                </label>
                <textarea
                  id="apt-reason"
                  rows={3}
                  value={aptForm.reason}
                  onChange={(e) => setAptForm((p) => ({ ...p, reason: e.target.value }))}
                  placeholder="e.g. Need dosage timing guidance for blood pressure + acidity medicines..."
                  className="w-full rounded-lg border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm focus:outline-none focus:border-primary"
                />
              </div>

              <Button type="submit" variant="accent" size="lg" className="w-full sm:w-fit">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Book Appointment</span>
              </Button>
            </form>

            {/* Right: My Booked Appointments */}
            <div className="lg:col-span-6 bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-architectural">
                <h2 className="font-display text-headline-sm text-ink-charcoal">
                  My Appointments ({myAppointments.length})
                </h2>
                <span className="font-label text-label-sm text-muted-slate">Live Status</span>
              </div>

              {myAppointments.length === 0 ? (
                <EmptyState
                  icon={<CalendarDays size={22} />}
                  title="No appointments booked yet"
                  description="Pick a pharmacist and slot on the left to book your consultation."
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {myAppointments.map((apt) => (
                    <div
                      key={apt.appointmentId}
                      className="cb-bento-card rounded-lg border border-border-architectural hover:border-primary/45 bg-page-canvas p-4 flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                            {apt.consultationType}
                          </span>
                          <span className="font-body text-body-sm text-primary">
                            {apt.pharmacistName}
                          </span>
                        </div>
                        <Badge variant={appointmentStatusVariant(apt.status)}>{apt.status}</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 font-label text-[12px] text-muted-slate tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={13} aria-hidden="true" />
                          {formatDateDDMMMYYYY(apt.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} aria-hidden="true" />
                          {apt.timeSlot}
                        </span>
                      </div>

                      <p className="font-body text-body-sm text-ink-charcoal">{apt.reason}</p>

                      {apt.staffNote && (
                        <p className="font-body text-[12px] text-on-primary-tint bg-primary-tint/50 rounded px-2.5 py-1.5">
                          <strong>Desk Note:</strong> {apt.staffNote}
                        </p>
                      )}

                      {apt.status === 'PENDING' && (
                        <div className="pt-1">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleCancelAppointment(apt)}
                          >
                            Cancel Slot
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </section>
    </PageTransition>
  );
}
