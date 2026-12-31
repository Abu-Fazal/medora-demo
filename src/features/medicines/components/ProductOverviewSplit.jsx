import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  Clock,
  FileUp,
  FlaskConical,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Store
} from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { DEMO_REFERENCE_DATE, STOCK_STATUS, STORAGE_TYPES } from '../../../core/config/constants';
import { formatINR } from '../../../core/utils/formatters';
import { isValidPhone } from '../../../core/utils/validators';
import { authService, patientCareService, storeService } from '../../../services';
import { CardReveal, CropTextReveal, CubertoButton, MOTION_EASE } from '../../../shared/animations';
import { Badge, Button, Input, Modal } from '../../../shared/ui';
import { getStockBadge } from './CatalogGridView';

function computeUnitPriceLabel(packSize, price) {
  const match = String(packSize || '').match(/(\d+)\s*(?:tablets?|capsules?|tabs?|caps?|strips?)/i);
  if (!match) return null;
  const count = Number(match[1]);
  if (!count || count <= 1 || !price) return null;
  const unitLabel = /capsule/i.test(packSize)
    ? 'cap'
    : /strip/i.test(packSize) && /vial/i.test(packSize)
      ? 'strip'
      : 'tab';
  return `Unit price ${formatINR(price / count)}/${unitLabel}`;
}

export default function ProductOverviewSplit({
  medicine,
  branch,
  hasSubstitutes,
  onAskSubstitute
}) {
  const gallery = useMemo(() => {
    const primaryImg = medicine.imageUrl || '/images/med-augmentin.png';
    const secondaryImg =
      medicine.storageType === STORAGE_TYPES.COLD
        ? '/images/cold-chain-fridge.png'
        : '/images/med-tablets-strip.png';
    return [
      {
        id: 'pack',
        src: primaryImg,
        alt: `${medicine.name} pack and carton`,
        caption: `${medicine.name} — Original Sealed Pack`
      },
      {
        id: 'detail',
        src: secondaryImg,
        alt:
          medicine.storageType === STORAGE_TYPES.COLD
            ? '2 to 8 degrees Celsius cold-chain storage unit'
            : `${medicine.name} blister foil close-up`,
        caption:
          medicine.storageType === STORAGE_TYPES.COLD
            ? 'Stored in 2°C–8°C Digital Cold-Chain Unit'
            : 'Tamper-Evident Foil Blister & Batch Seal'
      },
      {
        id: 'counter',
        src: '/images/home-counter.png',
        alt: 'Medora Apothecary Greater Kailash dispensing counter',
        caption: `Dispensed at ${branch?.shortName || 'GK-II Main Store'}`
      }
    ];
  }, [medicine.imageUrl, medicine.name, medicine.storageType, branch?.shortName]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [fulfillment, setFulfillment] = useState('pickup');
  const loggedInPatient = authService.getUserSession()?.user || null;
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [reserveRef, setReserveRef] = useState('');
  const [reserveError, setReserveError] = useState('');
  const [reserveForm, setReserveForm] = useState({
    fullName: loggedInPatient?.name || '',
    phone: loggedInPatient?.phone || '',
    packs: '1',
    durationDays: '15',
    pickupSlot: 'Ready in 15 mins',
    notes: '',
    rxFileName: ''
  });

  useEffect(() => {
    setSelectedIdx(0);
    setReserveRef('');
  }, [medicine.medicineId]);

  useEffect(() => {
    if (reserveModalOpen && loggedInPatient) {
      setReserveForm((prev) => ({
        ...prev,
        fullName: prev.fullName || loggedInPatient.name || '',
        phone: prev.phone || loggedInPatient.phone || ''
      }));
    }
  }, [reserveModalOpen, loggedInPatient?.userId]);

  const activeImg = gallery[selectedIdx] || gallery[0];
  const stockBadge = getStockBadge(medicine);
  const displayPrice = medicine.consumerSellingPrice || medicine.mrp;
  const hasDiscount = medicine.mrp && displayPrice < medicine.mrp;
  const unitLabel = computeUnitPriceLabel(medicine.packSize, displayPrice);
  const isOutOfStock = medicine.stockStatus === STOCK_STATUS.OUT_OF_STOCK;

  const scheduleLabel =
    medicine.schedule === 'H1'
      ? 'Schedule H1 · Statutory Rx'
      : medicine.schedule === 'H'
        ? 'Schedule H · Rx Required'
        : 'OTC · No Rx Required';

  const handleReserveSubmit = (e) => {
    e.preventDefault();
    setReserveError('');
    if (!reserveForm.fullName.trim() || reserveForm.fullName.trim().length < 2) {
      setReserveError('Please enter patient or attendant name (at least 2 characters).');
      return;
    }
    if (!isValidPhone(reserveForm.phone.trim())) {
      setReserveError('Please enter a valid 10-digit mobile / WhatsApp number.');
      return;
    }
    const modeLabel =
      fulfillment === 'pickup'
        ? `Counter Pickup (${reserveForm.pickupSlot})`
        : '45-Min Local Dispatch';
    const noteSuffix = reserveForm.notes.trim() ? ` | Note: ${reserveForm.notes.trim()}` : '';
    const res = storeService.submitInquiry({
      branchId: branch?.branchId || 'branch_gk2',
      fullName: reserveForm.fullName.trim(),
      contact: reserveForm.phone.trim(),
      topic: fulfillment === 'pickup' ? 'Store Pickup Reserve' : '45-Min Dispatch Request',
      medicineName: `${medicine.name} (${medicine.packSize}) x ${reserveForm.packs}`,
      message: `Reserved ${medicine.name} (${medicine.packSize}) x ${reserveForm.packs} (${reserveForm.durationDays}-day course) via ${modeLabel} at ${branch?.shortName || 'GK-II Main Store'}.${noteSuffix}`,
      rxFileName: reserveForm.rxFileName || ''
    });
    if (res.ok) {
      patientCareService.createRefillOrder({
        customerId: loggedInPatient?.userId || `usr_${Date.now()}`,
        customerName: reserveForm.fullName.trim(),
        phone: reserveForm.phone.trim(),
        email: loggedInPatient?.email || '',
        branchId: branch?.branchId || 'branch_gk2',
        medicineId: medicine.medicineId,
        medicineName: medicine.name,
        dosageSchedule: reserveForm.notes.trim() || 'As directed by physician',
        quantityDispensed: `${reserveForm.packs} Pack (${medicine.packSize})`,
        purchaseDate: DEMO_REFERENCE_DATE,
        durationDays: Math.max(1, Number(reserveForm.durationDays) || 15),
        fulfillmentType: fulfillment === 'pickup' ? 'Counter Pickup' : '45-Min Local Dispatch',
        orderStatus: 'ORDERED',
        rxFileName: reserveForm.rxFileName || ''
      });
      setReserveRef(res.data.inquiryId);
      setReserveModalOpen(false);
      setReserveForm({
        fullName: loggedInPatient?.name || '',
        phone: loggedInPatient?.phone || '',
        packs: '1',
        durationDays: '15',
        pickupSlot: 'Ready in 15 mins',
        notes: '',
        rxFileName: ''
      });
      toast.success(`${medicine.name} ordered & tracked for refill reminders.`);
    }
  };

  const closeReserveModal = () => {
    setReserveModalOpen(false);
    setReserveError('');
    setReserveForm({
      fullName: loggedInPatient?.name || '',
      phone: loggedInPatient?.phone || '',
      packs: '1',
      durationDays: '15',
      pickupSlot: 'Ready in 15 mins',
      notes: '',
      rxFileName: ''
    });
  };

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-8 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left (50% -> 6 cols): Interactive Product Gallery + Authenticity Tags */}
        <div className="lg:col-span-6 flex flex-col gap-4 min-w-0">
          <CardReveal immediate y={32} duration={1.35}>
            <div className="bg-card-surface border border-border-architectural rounded-xl p-4 flex flex-col gap-4">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                data-cursor="ZOOM"
                aria-label={`Zoom image: ${activeImg.caption}`}
                className="cb-media-card block w-full bg-stone-surface rounded-lg overflow-hidden aspect-[4/3] border border-border-architectural/60 p-0 cursor-pointer"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeImg.src}
                    src={activeImg.src}
                    alt={activeImg.alt}
                    initial={{ opacity: 0.35 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.18, ease: MOTION_EASE }}
                    onError={(e) => {
                      if (e.currentTarget.getAttribute('src') !== '/images/med-augmentin.png') {
                        e.currentTarget.src = '/images/med-augmentin.png';
                      }
                    }}
                    className="cb-media-img w-full h-full object-cover"
                  />
                </AnimatePresence>
              </button>

            {/* 3 Clean Thumbnails */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {gallery.map((thumb, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    aria-label={thumb.caption}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedIdx(idx)}
                    className={`rounded-md overflow-hidden aspect-[4/3] bg-stone-surface p-0 cursor-pointer transition-all duration-state-change ${
                      isSelected
                        ? 'border-2 border-primary shadow-focus'
                        : 'border border-border-architectural hover:border-primary'
                    }`}
                  >
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.getAttribute('src') !== '/images/med-augmentin.png') {
                          e.currentTarget.src = '/images/med-augmentin.png';
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
          </CardReveal>

          {/* Storage & Authenticity Badge Strip */}
          <CardReveal immediate delay={0.18} y={24} duration={1.2}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="cb-bento-card bg-primary-tint border border-border-architectural hover:border-primary/45 rounded-lg px-3 py-2.5 flex items-center gap-2">
                <ShieldCheck size={16} className="text-primary shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-primary-tint">Batch Verified</span>
              </div>
              <div className="cb-bento-card bg-cerulean-tint border border-border-architectural hover:border-cerulean-blue/45 rounded-lg px-3 py-2.5 flex items-center gap-2">
                <QrCode size={16} className="text-on-cerulean-tint shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-cerulean-tint">
                  Hologram Checked
                </span>
              </div>
              <div className="cb-bento-card bg-stone-surface border border-border-architectural hover:border-primary/45 rounded-lg px-3 py-2.5 flex items-center gap-2">
                <Store size={16} className="text-ink-charcoal shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-ink-charcoal">
                  Store Pick-up Ready
                </span>
              </div>
            </div>
          </CardReveal>
        </div>

        {/* Right (50% -> 6 cols): Salt, MRP, Rx, Pickup Selector & CTAs */}
        <div id="reserve-box" className="lg:col-span-6 flex flex-col gap-5 sm:gap-6 min-w-0">
          <CardReveal immediate y={20} duration={1.1}>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={medicine.schedule === 'OTC' ? 'primary' : 'terracotta'}>
                {scheduleLabel}
              </Badge>
              <Badge variant={stockBadge.variant} dot={stockBadge.dot} tabular>
                {stockBadge.label}
              </Badge>
              {medicine.storageType === STORAGE_TYPES.COLD && (
                <Badge variant="cerulean">
                  <Snowflake size={12} aria-hidden="true" />
                  <span>2°C–8°C Cold Chain</span>
                </Badge>
              )}
            </div>
          </CardReveal>

          <div className="flex flex-col gap-3">
            <CropTextReveal
              as="h1"
              immediate
              delay={0.08}
              text={medicine.name || ''}
              className="font-display text-[28px] sm:text-[34px] lg:text-headline-lg 2xl:text-[42px] leading-[1.18] text-ink-charcoal break-words"
            />

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cerulean-tint text-on-cerulean-tint font-label text-label-md">
                <FlaskConical size={14} className="shrink-0" aria-hidden="true" />
                <span>{medicine.genericName}</span>
              </span>
            </div>

            <p className="font-body text-body-md text-muted-slate">
              Manufactured by{' '}
              <Link
                to={`${PUBLIC_ROUTES.MEDICINES}?q=${encodeURIComponent(medicine.manufacturer)}`}
                className="text-primary font-label font-semibold hover:underline"
              >
                {medicine.manufacturer}
              </Link>
            </p>
          </div>

          {/* MRP Pricing Card (Public Field Guard: no internal PTR/PTC/batch/expiry leaked) */}
          <CardReveal immediate delay={0.16} y={28} duration={1.3}>
            <div className="cb-bento-card bg-card-surface border border-border-architectural hover:border-primary/45 rounded-xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="font-label text-label-sm text-muted-slate">
                {hasDiscount ? 'Medora Counter Price (MRP Inclusive)' : 'Maximum Retail Price (MRP)'}
              </span>
              <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                <span className="font-display text-kpi-lg 2xl:text-[32px] text-ink-charcoal tabular-nums">
                  {formatINR(displayPrice)}
                </span>
                {hasDiscount && (
                  <span className="font-label text-label-md text-muted-slate line-through tabular-nums">
                    {formatINR(medicine.mrp)}
                  </span>
                )}
                {hasDiscount && medicine.discountPercent > 0 && (
                  <Badge variant="primary" tabular>
                    Save {Math.round(medicine.discountPercent)}%
                  </Badge>
                )}
                <span className="font-body text-body-sm text-muted-slate">
                  / {medicine.packSize}
                </span>
              </div>
              <p className="font-label text-label-sm text-muted-slate mt-1.5 tabular-nums">
                Inclusive of all taxes{unitLabel ? ` · ${unitLabel}` : ''}
              </p>
            </div>

            <div className="bg-stone-surface border border-border-architectural rounded-lg px-4 py-2.5 sm:text-right">
              <span className="font-label text-label-sm text-muted-slate block">
                Supply Provenance
              </span>
              <span className="font-label text-label-md font-semibold text-ink-charcoal block mt-0.5">
                {medicine.storageType === STORAGE_TYPES.COLD
                  ? '2°C–8°C Logged · GST Invoice'
                  : 'Authorized C&F · GST Invoice'}
              </span>
            </div>
          </div>
          </CardReveal>

          {/* Interactive Store Counter & Pickup Selector */}
          <CardReveal immediate delay={0.24} y={32} duration={1.35}>
          <div className="bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-headline-sm text-ink-charcoal">
                Counter &amp; Pickup Availability
              </span>
              <span className="font-label text-label-sm text-primary">
                {branch?.shortName || 'GK-II Main Store'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer transition-all duration-state-change ${
                  fulfillment === 'pickup'
                    ? 'border-2 border-primary bg-primary-tint'
                    : 'border border-border-architectural bg-stone-surface hover:border-primary'
                }`}
              >
                <input
                  type="radio"
                  name="fulfillment"
                  checked={fulfillment === 'pickup'}
                  onChange={() => setFulfillment('pickup')}
                  className="mt-1 accent-primary cursor-pointer"
                />
                <div className="min-w-0">
                  <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                    Counter Pickup
                  </span>
                  <span className="font-body text-body-sm text-muted-slate block mt-0.5">
                    {isOutOfStock ? '24h C&F Sourcing · Free' : 'Ready in 10 mins · Free'}
                  </span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer transition-all duration-state-change ${
                  fulfillment === 'dispatch'
                    ? 'border-2 border-primary bg-primary-tint'
                    : 'border border-border-architectural bg-stone-surface hover:border-primary'
                }`}
              >
                <input
                  type="radio"
                  name="fulfillment"
                  checked={fulfillment === 'dispatch'}
                  onChange={() => setFulfillment('dispatch')}
                  className="mt-1 accent-primary cursor-pointer"
                />
                <div className="min-w-0">
                  <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                    45-Min Local Dispatch
                  </span>
                  <span className="font-body text-body-sm text-muted-slate block mt-0.5">
                    South Delhi ·{' '}
                    {medicine.storageType === STORAGE_TYPES.COLD
                      ? 'Gel-pack insulated'
                      : 'Rx verified'}
                  </span>
                </div>
              </label>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <CubertoButton
                type="button"
                variant="accent"
                onClick={() => setReserveModalOpen(true)}
                icon={<ShoppingBag size={16} aria-hidden="true" />}
                className="flex-1 px-5 py-3 text-label-lg"
              >
                {isOutOfStock
                  ? 'Request 24h Procurement'
                  : fulfillment === 'pickup'
                    ? 'Reserve for Store Pickup'
                    : 'Request 45-Min Dispatch'}
              </CubertoButton>

              {hasSubstitutes ? (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={onAskSubstitute}
                  className="w-full sm:w-auto"
                >
                  Ask Pharmacist About Substitute
                </Button>
              ) : (
                <Button
                  as={Link}
                  to={PUBLIC_ROUTES.PHARMACIST}
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Ask Pharmacist Desk
                </Button>
              )}
            </div>

            {reserveRef && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-primary-tint border border-primary/25 text-on-primary-tint font-body text-body-sm"
              >
                <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Reserved under ref <strong className="tabular-nums">{reserveRef}</strong> at{' '}
                  {branch?.shortName || 'GK-II Counter'}.{' '}
                  {medicine.schedule !== 'OTC'
                    ? `Please carry your valid Schedule ${medicine.schedule} prescription at dispensing.`
                    : 'Show this reference at the counter for express pickup.'}
                </span>
              </div>
            )}
          </div>
          </CardReveal>
        </div>
      </div>

      {/* Image Zoom Lightbox Modal */}
      <Modal
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={medicine.name}
        description={activeImg.caption}
        maxWidth={780}
      >
        <img
          src={activeImg.src}
          alt={activeImg.alt}
          className="w-full max-h-[65vh] object-contain rounded-lg bg-stone-surface border border-border-architectural"
        />
      </Modal>

      {/* Reserve / Dispatch Confirmation Modal */}
      <Modal
        open={reserveModalOpen}
        onClose={closeReserveModal}
        title={
          fulfillment === 'pickup'
            ? `Reserve ${medicine.name} for Counter Pickup`
            : `Request 45-Min Dispatch for ${medicine.name}`
        }
        description={`${medicine.packSize} · ${formatINR(displayPrice)} at ${branch?.shortName || 'GK-II Store'}`}
        maxWidth={520}
      >
        <form onSubmit={handleReserveSubmit} noValidate className="flex flex-col gap-4">
          {reserveError && (
            <div
              role="alert"
              className="rounded-lg border border-accent-terracotta/40 bg-terracotta-tint text-on-terracotta-tint px-3 py-2 font-body text-body-sm"
            >
              {reserveError}
            </div>
          )}

          <Input
            id="res-name"
            label="Patient or Attendant Name"
            placeholder="e.g. Rohan Kapoor"
            value={reserveForm.fullName}
            onChange={(e) => {
              setReserveForm((s) => ({ ...s, fullName: e.target.value }));
              if (reserveError) setReserveError('');
            }}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Input
              id="res-phone"
              label="Mobile / WhatsApp"
              placeholder="+91 98110 XXXXX"
              tabular
              value={reserveForm.phone}
              onChange={(e) => {
                setReserveForm((s) => ({ ...s, phone: e.target.value }));
                if (reserveError) setReserveError('');
              }}
              required
            />
            <Input
              id="res-packs"
              label="Packs"
              type="number"
              min="1"
              max="10"
              tabular
              value={reserveForm.packs}
              onChange={(e) => setReserveForm((s) => ({ ...s, packs: e.target.value }))}
              required
            />
            <Input
              id="res-days"
              label="Course (Days)"
              type="number"
              min="1"
              max="180"
              tabular
              value={reserveForm.durationDays}
              onChange={(e) => setReserveForm((s) => ({ ...s, durationDays: e.target.value }))}
              required
            />
          </div>

          {fulfillment === 'pickup' && (
            <div>
              <span className="font-label text-label-sm font-medium text-ink-charcoal inline-flex items-center gap-1.5 mb-2">
                <Clock size={13} className="text-primary" aria-hidden="true" />
                <span>Preferred Counter Pickup Slot</span>
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'Ready in 15 mins',
                  'Today Afternoon',
                  'Today Evening (6-9 PM)',
                  'Tomorrow Morning'
                ].map((slot) => {
                  const active = reserveForm.pickupSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setReserveForm((s) => ({ ...s, pickupSlot: slot }))}
                      className={`px-2.5 py-2 rounded border font-label text-[12px] font-medium text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-primary-tint border-primary text-on-primary-tint font-semibold'
                          : 'bg-page-canvas border-border-architectural text-ink-charcoal hover:bg-stone-surface'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {medicine.schedule !== 'OTC' && (
            <div className="p-3 rounded-lg bg-terracotta-tint border border-accent-terracotta/30 text-on-terracotta-tint flex flex-col gap-2">
              <p className="font-body text-body-sm">
                <strong>Schedule {medicine.schedule} Prescription Required:</strong> Attach your
                prescription now or carry the original at pickup.
              </p>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-card-surface border border-border-architectural text-ink-charcoal font-label text-label-sm font-semibold w-fit cursor-pointer hover:bg-stone-surface">
                <FileUp size={14} className="text-primary" aria-hidden="true" />
                <span>
                  {reserveForm.rxFileName
                    ? `Attached: ${reserveForm.rxFileName}`
                    : 'Attach Rx (JPG / PNG / PDF)'}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setReserveForm((s) => ({ ...s, rxFileName: file.name }));
                    }
                  }}
                />
              </label>
            </div>
          )}

          <div>
            <label
              htmlFor="res-notes"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Optional Note for Pharmacist
            </label>
            <input
              id="res-notes"
              type="text"
              value={reserveForm.notes}
              onChange={(e) => setReserveForm((s) => ({ ...s, notes: e.target.value }))}
              placeholder="e.g. Need cold-chain gel pack / confirm substitute"
              className="w-full rounded border border-border-architectural bg-page-canvas px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-architectural">
            <Button variant="secondary" onClick={closeReserveModal}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Confirm &amp; Send to Desk
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
