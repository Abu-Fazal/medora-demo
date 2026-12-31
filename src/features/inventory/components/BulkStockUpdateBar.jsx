import { useState } from 'react';
import toast from 'react-hot-toast';
import { ListChecks, X } from 'lucide-react';

export default function BulkStockUpdateBar({
  selectedCount = 0,
  onApplyBulk,
  onClearSelection
}) {
  const [bulkQty, setBulkQty] = useState('');
  const [bulkStatus, setBulkStatus] = useState('KEEP');
  const [bulkExpiry, setBulkExpiry] = useState('');

  const handleApply = (e) => {
    e.preventDefault();
    if (selectedCount === 0) {
      toast.error('Select at least one batch row using checkboxes first.');
      return;
    }

    const setOutOfStock = bulkStatus === 'OUT_OF_STOCK';
    if (!setOutOfStock && bulkQty === '' && !bulkExpiry) {
      toast.error('Enter a Quantity, Expiry Date, or choose Out-of-Stock.');
      return;
    }

    onApplyBulk({
      qty: bulkQty !== '' ? Number(bulkQty) : undefined,
      expiryDate: bulkExpiry || undefined,
      setOutOfStock
    });

    setBulkQty('');
    setBulkStatus('KEEP');
    setBulkExpiry('');
  };

  return (
    <section
      aria-label="Bulk Stock Update Controls"
      className={`bg-forest-pine text-on-forest-pine border border-primary/40 rounded-lg px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-all duration-200 ${
        selectedCount > 0 ? 'ring-1 ring-primary/60 shadow-sm' : ''
      }`}
    >
      <div className="flex items-center gap-2.5">
        <ListChecks size={17} className="text-primary-tint shrink-0" aria-hidden="true" />
        <span className="font-label text-label-md tabular-nums">
          Bulk Stock Update:{' '}
          <strong className="font-semibold">
            {selectedCount} row{selectedCount === 1 ? '' : 's'} selected
          </strong>
        </span>
        {selectedCount > 0 && (
          <button
            type="button"
            onClick={onClearSelection}
            className="adm-press inline-flex items-center gap-0.5 font-label text-[11px] text-primary-tint hover:text-on-forest-pine bg-transparent border-0 p-0 cursor-pointer"
          >
            <X size={12} aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <form onSubmit={handleApply} className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min="0"
          placeholder="Set Qty"
          aria-label="Bulk set stock quantity"
          value={bulkQty}
          disabled={bulkStatus === 'OUT_OF_STOCK'}
          onChange={(e) => setBulkQty(e.target.value)}
          className="w-24 rounded border border-primary/50 bg-forest-pine-hover px-2.5 py-1.5 font-body text-body-sm text-on-forest-pine placeholder:text-primary-tint/80 tabular-nums disabled:opacity-45 focus:outline-none focus:border-primary-tint"
        />

        <select
          aria-label="Bulk stock status override"
          value={bulkStatus}
          onChange={(e) => setBulkStatus(e.target.value)}
          className="rounded border border-primary/50 bg-forest-pine-hover px-2.5 py-1.5 font-label text-label-sm text-on-forest-pine focus:outline-none focus:border-primary-tint cursor-pointer"
        >
          <option value="KEEP">Status: Auto from Qty</option>
          <option value="OUT_OF_STOCK">Set Out-of-Stock (Qty 0)</option>
        </select>

        <input
          type="date"
          aria-label="Bulk expiry date override"
          value={bulkExpiry}
          onChange={(e) => setBulkExpiry(e.target.value)}
          className="rounded border border-primary/50 bg-forest-pine-hover px-2.5 py-1.5 font-body text-body-sm text-on-forest-pine tabular-nums focus:outline-none focus:border-primary-tint"
        />

        <button
          type="submit"
          disabled={selectedCount === 0}
          className="adm-press px-3.5 py-1.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover disabled:opacity-50 text-on-accent-terracotta font-label text-label-sm font-semibold border-0 cursor-pointer disabled:cursor-not-allowed"
        >
          Apply Bulk Update
        </button>
      </form>
    </section>
  );
}
