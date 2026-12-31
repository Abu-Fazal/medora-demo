import { useState } from 'react';
import toast from 'react-hot-toast';
import { Percent } from 'lucide-react';
import { Button, Modal } from '../../../shared/ui';

const DISCOUNT_PRESETS = [5, 10, 12, 15, 20];

export default function BulkDiscountModal({
  open,
  categories = [],
  pricingItems = [],
  onClose,
  onApplyBulkDiscount
}) {
  const [categoryId, setCategoryId] = useState('ALL');
  const [discountPercent, setDiscountPercent] = useState('10');
  const [reason, setReason] = useState('Seasonal retail discount rule');

  const affectedCount = pricingItems.filter(
    (item) => categoryId === 'ALL' || item.categoryId === categoryId
  ).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(discountPercent);
    if (Number.isNaN(num) || num < 0 || num > 90) {
      toast.error('Discount must be between 0% and 90%.');
      return;
    }
    onApplyBulkDiscount({
      categoryId,
      discountPercent: num,
      reason: reason.trim() || `Bulk ${num}% discount rule`
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bulk Discount Rules"
      description="Recalculate Consumer Selling Price across all SKUs or a specific health category with full audit logging."
      maxWidth={520}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="bulk-disc-cat"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Target Category Scope
          </label>
          <select
            id="bulk-disc-cat"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">All Priced Medicines ({pricingItems.length} SKUs)</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="bulk-disc-pct"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Discount Off Printed MRP (%) *
          </label>
          <input
            id="bulk-disc-pct"
            type="number"
            step="0.5"
            min="0"
            max="90"
            required
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal tabular-nums focus:outline-none focus:border-primary"
          />

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {DISCOUNT_PRESETS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setDiscountPercent(String(pct))}
                className={`px-2.5 py-1 rounded-full font-label text-[11px] font-semibold border cursor-pointer transition-colors tabular-nums ${
                  Number(discountPercent) === pct
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-stone-surface text-ink-charcoal border-border-architectural hover:bg-primary-tint'
                }`}
              >
                {pct}% off MRP
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="bulk-disc-reason"
            className="block font-label text-label-sm font-medium text-ink-charcoal mb-1"
          >
            Audit Trail Reason
          </label>
          <input
            id="bulk-disc-reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded border border-border-architectural bg-card-surface px-3 py-2 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          />
        </div>

        <div className="bg-amber-tint border border-amber-turmeric/40 rounded-lg px-3.5 py-2.5 font-body text-body-sm text-on-amber-tint tabular-nums">
          This rule will update <strong className="font-semibold">{affectedCount} SKU(s)</strong>{' '}
          and append immutable diff entries to Price History.
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-architectural">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" disabled={affectedCount === 0}>
            <Percent size={14} aria-hidden="true" />
            <span>Apply to {affectedCount} SKUs</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
