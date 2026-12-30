import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  FlaskConical,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Store
} from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { STOCK_STATUS, STORAGE_TYPES } from '../../../core/config/constants';
import { formatINR } from '../../../core/utils/formatters';
import { storeService } from '../../../services';
import { MOTION_EASE, MagneticButton, TextMaskReveal } from '../../../shared/animations';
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
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [reserveRef, setReserveRef] = useState('');
  const [reserveForm, setReserveForm] = useState({
    fullName: '',
    phone: '',
    packs: '1'
  });

  useEffect(() => {
    setSelectedIdx(0);
    setReserveRef('');
  }, [medicine.medicineId]);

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
    if (!reserveForm.fullName.trim() || !reserveForm.phone.trim()) {
      toast.error('Please enter your name and mobile number to reserve.');
      return;
    }
    const modeLabel =
      fulfillment === 'pickup' ? 'Counter Pickup (Ready in 10 mins)' : '45-Min Local Dispatch';
    const res = storeService.submitInquiry({
      fullName: reserveForm.fullName.trim(),
      phone: reserveForm.phone.trim(),
      topic: `Medicine Reserve: ${medicine.name}`,
      message: `${medicine.name} (${medicine.packSize}) x ${reserveForm.packs} via ${modeLabel}`
    });
    if (res.ok) {
      setReserveRef(res.data.inquiryId);
      setReserveModalOpen(false);
      setReserveForm({ fullName: '', phone: '', packs: '1' });
      toast.success(`${medicine.name} reserved at ${branch?.shortName || 'GK-II Counter'}.`);
    }
  };

  const closeReserveModal = () => {
    setReserveModalOpen(false);
    setReserveForm({ fullName: '', phone: '', packs: '1' });
  };

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-8 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left (50% -> 6 cols): Interactive Product Gallery + Authenticity Tags */}
        <div className="lg:col-span-6 flex flex-col gap-4 min-w-0">
          <div className="bg-card-surface border border-border-architectural rounded-xl p-4 flex flex-col gap-4">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              data-cursor="ZOOM"
              aria-label={`Zoom image: ${activeImg.caption}`}
              className="block w-full bg-stone-surface rounded-lg overflow-hidden aspect-[4/3] border border-border-architectural/60 p-0 cursor-pointer"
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
                  className="w-full h-full object-cover"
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

          {/* Storage & Authenticity Badge Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="bg-primary-tint border border-border-architectural rounded-lg px-3 py-2.5 flex items-center gap-2">
              <ShieldCheck size={16} className="text-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-primary-tint">Batch Verified</span>
            </div>
            <div className="bg-cerulean-tint border border-border-architectural rounded-lg px-3 py-2.5 flex items-center gap-2">
              <QrCode size={16} className="text-on-cerulean-tint shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-cerulean-tint">
                Hologram Checked
              </span>
            </div>
            <div className="bg-stone-surface border border-border-architectural rounded-lg px-3 py-2.5 flex items-center gap-2">
              <Store size={16} className="text-ink-charcoal shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-ink-charcoal">
                Store Pick-up Ready
              </span>
            </div>
          </div>
        </div>

        {/* Right (50% -> 6 cols): Salt, MRP, Rx, Pickup Selector & CTAs */}
        <div id="reserve-box" className="lg:col-span-6 flex flex-col gap-5 sm:gap-6 min-w-0">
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

          <div className="flex flex-col gap-3">
            <TextMaskReveal immediate>
              <h1 className="font-display text-[28px] sm:text-[34px] lg:text-headline-lg 2xl:text-[42px] leading-[1.18] text-ink-charcoal break-words">
                {medicine.name}
              </h1>
            </TextMaskReveal>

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
          <div className="bg-card-surface border border-border-architectural rounded-xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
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

          {/* Interactive Store Counter & Pickup Selector */}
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
              <MagneticButton
                type="button"
                onClick={() => setReserveModalOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-lg transition-colors duration-state-change cursor-pointer border-0"
              >
                <ShoppingBag size={16} aria-hidden="true" />
                <span>
                  {isOutOfStock
                    ? 'Request 24h Procurement'
                    : fulfillment === 'pickup'
                      ? 'Reserve for Store Pickup'
                      : 'Request 45-Min Dispatch'}
                </span>
              </MagneticButton>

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
      >
        <form onSubmit={handleReserveSubmit} className="flex flex-col gap-4">
          <Input
            id="res-name"
            label="Patient or Attendant Name"
            placeholder="e.g. Rohan Kapoor"
            value={reserveForm.fullName}
            onChange={(e) => setReserveForm((s) => ({ ...s, fullName: e.target.value }))}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="res-phone"
              label="Mobile / WhatsApp Number"
              placeholder="+91 98110 XXXXX"
              tabular
              value={reserveForm.phone}
              onChange={(e) => setReserveForm((s) => ({ ...s, phone: e.target.value }))}
              required
            />
            <Input
              id="res-packs"
              label="Packs Needed"
              type="number"
              min="1"
              max="10"
              tabular
              value={reserveForm.packs}
              onChange={(e) => setReserveForm((s) => ({ ...s, packs: e.target.value }))}
              required
            />
          </div>
          {medicine.schedule !== 'OTC' && (
            <div className="p-3 rounded-lg bg-terracotta-tint text-on-terracotta-tint font-body text-body-sm">
              <strong>Schedule {medicine.schedule} Prescription Required:</strong> Dispensing
              pharmacist will verify a valid clinician prescription before handover.
            </div>
          )}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-architectural">
            <Button variant="secondary" onClick={closeReserveModal}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Confirm Reservation
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
