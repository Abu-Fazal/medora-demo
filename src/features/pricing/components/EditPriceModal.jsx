import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';
import {
  calculateDiscountPercent,
  calculateEffectivePrice
} from '../../../core/algorithms/pricingDiff.algo';
import { Button, Modal } from '../../../shared/ui';

export default function EditPriceModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({
    mrp: '',
    consumerSellingPrice: '',
    ptr: '',
    ptc: '',
    discountPercent: '',
    reason: 'Hospital discount revision',
    manufacturerPriceListUrl: ''
  });
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (!item) return;
    setForm({
      mrp: String(item.mrp ?? ''),
      consumerSellingPrice: String(item.consumerSellingPrice ?? ''),
      ptr: String(item.ptr ?? ''),
      ptc: String(item.ptc ?? ''),
      discountPercent: String(item.discountPercent ?? 0),
      reason: 'Hospital discount revision',
      manufacturerPriceListUrl: item.manufacturerPriceListUrl || ''
    });
    setErrors([]);
  }, [item]);

  if (!item) return null;

  const handleMrpChange = (val) => {
    const nextMrp = Number(val);
    const nextSell = Number(form.consumerSellingPrice);
    const nextDisc =
      !Number.isNaN(nextMrp) && nextMrp > 0 && !Number.isNaN(nextSell) && nextSell <= nextMrp
        ? calculateDiscountPercent(nextMrp, nextSell)
        : form.discountPercent;
    setForm((p) => ({ ...p, mrp: val, discountPercent: String(nextDisc) }));
    setErrors([]);
  };

  const handleSellingChange = (val) => {
    const nextMrp = Number(form.mrp);
    const nextSell = Number(val);
    const nextDisc =
      !Number.isNaN(nextMrp) && nextMrp > 0 && !Number.isNaN(nextSell)
        ? calculateDiscountPercent(nextMrp, nextSell)
        : 0;
    setForm((p) => ({ ...p, consumerSellingPrice: val, discountPercent: String(nextDisc) }));
    setErrors([]);
  };

  const handleDiscountChange = (val) => {
    const nextMrp = Number(form.mrp);
    const disc = Number(val);
    const nextSell =
      !Number.isNaN(nextMrp) && nextMrp > 0 && !Number.isNaN(disc) && disc >= 0 && disc <= 90
        ? calculateEffectivePrice(nextMrp, disc)
        : form.consumerSellingPrice;
    setForm((p) => ({ ...p, discountPercent: val, consumerSellingPrice: String(nextSell) }));
    setErrors([]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.reason.trim()) {
      setErrors(['Please provide a short reason for the immutable audit log.']);
      return;
    }

    const res = onSave(
      item.medicineId,
      {
        mrp: Number(form.mrp),
        consumerSellingPrice: Number(form.consumerSellingPrice),
        ptr: Number(form.ptr),
        ptc: Number(form.ptc),
        discountPercent: Number(form.discountPercent),
        manufacturerPriceListUrl: form.manufacturerPriceListUrl
      },
      form.reason.trim()
    );

    if (res && !res.ok) {
      setErrors(res.errors || [res.error || 'Invalid pricing input.']);
    }
  };

  const marginPct =
    Number(form.consumerSellingPrice) > 0 && Number(form.ptr) > 0
      ? (((Number(form.consumerSellingPrice) - Number(form.ptr)) / Number(form.consumerSellingPrice)) * 100).toFixed(1)
      : null;

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={`Edit Pricing · ${item.medicineName}`}
      description={`${item.manufacturer || item.brandName} · Immutable diff logged to Price History`}
      maxWidth={560}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="price-mrp"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Printed MRP (₹) *
            </label>
            <input
              id="price-mrp"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.mrp}
              onChange={(e) => handleMrpChange(e.target.value)}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="price-selling"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Consumer Selling Price (₹) *
            </label>
            <input
              id="price-selling"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.consumerSellingPrice}
              onChange={(e) => handleSellingChange(e.target.value)}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="price-ptr"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              PTR · Purchase Price (₹)
            </label>
            <input
              id="price-ptr"
              type="number"
              step="0.01"
              min="0"
              value={form.ptr}
              onChange={(e) => setForm((p) => ({ ...p, ptr: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="price-ptc"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              PTC · Patient Institutional (₹)
            </label>
            <input
              id="price-ptc"
              type="number"
              step="0.01"
              min="0"
              value={form.ptc}
              onChange={(e) => setForm((p) => ({ ...p, ptc: e.target.value }))}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="price-discount"
              className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
            >
              Discount % (Auto-Syncs Selling)
            </label>
            <input
              id="price-discount"
              type="number"
              step="0.1"
              min="0"
              max="90"
              value={form.discountPercent}
              onChange={(e) => handleDiscountChange(e.target.value)}
              className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div className="bg-stone-surface border border-border-architectural rounded px-3 py-2 flex flex-col justify-center">
            <span className="font-label text-[11px] text-muted-slate">Estimated Retail Margin</span>
            <span className="font-display text-headline-sm text-primary tabular-nums">
              {marginPct ? `${marginPct}%` : '—'}
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="price-reason"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Audit Reason *
          </label>
          <input
            id="price-reason"
            type="text"
            required
            placeholder="e.g. Hospital discount, GSK Q1 revision, NPPA cap sync"
            value={form.reason}
            onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        {/* Optional Manufacturer Rate Sheet Attachment */}
        <div className="bg-stone-surface border border-border-architectural rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
              Manufacturer Rate Sheet Proof
            </span>
            <span className="font-body text-[12px] text-muted-slate truncate block">
              {form.manufacturerPriceListUrl || 'No PDF/CSV price list attached'}
            </span>
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-page-canvas font-label text-label-sm font-semibold text-primary cursor-pointer shrink-0">
            <Upload size={13} aria-hidden="true" />
            <span>Attach File</span>
            <input
              type="file"
              accept=".pdf,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                setForm((p) => ({ ...p, manufacturerPriceListUrl: `/docs/${file.name}` }));
                toast.success(`Attached rate sheet ${file.name}`);
              }}
            />
          </label>
        </div>

        {errors.length > 0 && (
          <div
            role="alert"
            className="rounded-lg bg-terracotta-tint border border-accent-terracotta/40 p-3 font-label text-label-sm text-on-terracotta-tint"
          >
            {errors.join(' ')}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent">
            Save &amp; Log Price Diff
          </Button>
        </div>
      </form>
    </Modal>
  );
}
