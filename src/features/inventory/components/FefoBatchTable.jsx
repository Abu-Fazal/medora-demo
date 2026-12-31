import { Minus, Plus, Search, Snowflake, Trash2, X } from 'lucide-react';
import { EXPIRY_BUCKETS, STOCK_STATUS } from '../../../core/config/constants';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { EmptyState } from '../../../shared/ui';

function getExpiryChip(batch) {
  const dateLabel = formatDateDDMMMYYYY(batch.expiryDate);
  if (batch.expiryBucket === EXPIRY_BUCKETS.EXPIRED) {
    return {
      text: `Expired · ${dateLabel}`,
      className: 'bg-terracotta-tint text-on-terracotta-tint border border-accent-terracotta/40'
    };
  }
  if (batch.expiryBucket === EXPIRY_BUCKETS.CRITICAL) {
    return {
      text: `${dateLabel} (${batch.daysUntilExpiry}d)`,
      className: 'bg-terracotta-tint text-on-terracotta-tint'
    };
  }
  if (batch.expiryBucket === EXPIRY_BUCKETS.WARNING) {
    return {
      text: `${dateLabel} (${batch.daysUntilExpiry}d)`,
      className: 'bg-amber-tint text-on-amber-tint'
    };
  }
  return {
    text: dateLabel,
    className: 'bg-primary-tint text-on-primary-tint'
  };
}

function getStockStatusChip(status) {
  if (status === STOCK_STATUS.OUT_OF_STOCK) {
    return {
      label: 'Out-of-Stock',
      className: 'bg-terracotta-tint text-on-terracotta-tint'
    };
  }
  if (status === STOCK_STATUS.LOW_STOCK) {
    return {
      label: 'Low Stock',
      className: 'bg-amber-tint text-on-amber-tint'
    };
  }
  return {
    label: 'In-Stock',
    className: 'bg-primary-tint text-on-primary-tint'
  };
}

export default function FefoBatchTable({
  batches = [],
  searchQuery,
  onSearchChange,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onStepQty,
  onEditBatch,
  onDeleteBatch,
  onResetFilters
}) {
  const allSelected =
    batches.length > 0 && batches.every((b) => selectedIds.has(b.batchId));

  return (
    <section
      aria-label="FEFO Batch Inventory Table"
      className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden"
    >
      {/* Inline Table Search + FEFO Badge */}
      <div className="px-4 py-3 border-b border-border-architectural flex flex-wrap items-center justify-between gap-3 bg-page-canvas/70">
        <div className="relative w-full sm:w-[320px]">
          <Search
            size={14}
            className="text-muted-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by medicine, batch #, or rack..."
            aria-label="Filter batches by medicine, batch number, or rack"
            className="w-full rounded border border-border-architectural bg-card-surface pl-8 pr-7 py-1.5 font-body text-body-sm text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear batch search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-slate hover:text-ink-charcoal bg-transparent border-0 p-0.5 cursor-pointer"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-[11px] font-semibold">
            FEFO Order: Earliest Expiry First
          </span>
          <span className="font-label text-label-sm text-muted-slate tabular-nums">
            {batches.length} batch{batches.length === 1 ? '' : 'es'}
          </span>
        </div>
      </div>

      {batches.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No batches match this filter"
            description="Switch back to All Batches or clear your search query to inspect every stock batch."
            actionLabel="Show All Batches"
            onAction={onResetFilters}
          />
        </div>
      ) : (
        <>
          {/* Desktop / Tablet FEFO Batch Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
                  <th scope="col" className="py-2.5 px-3 w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={onToggleSelectAll}
                      aria-label="Select all visible batches"
                      className="w-4 h-4 rounded border-border-architectural accent-primary cursor-pointer"
                    />
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Medicine &amp; Strength
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Batch No. &amp; Rack
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Expiry Date (FEFO)
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Internal Stock Qty
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Stock Status
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Last Updated
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal tabular-nums">
                {batches.map((batch) => {
                  const isSelected = selectedIds.has(batch.batchId);
                  const expiryChip = getExpiryChip(batch);
                  const statusChip = getStockStatusChip(batch.stockStatus);

                  return (
                    <tr
                      key={batch.batchId}
                      className={`adm-row ${
                        isSelected ? 'bg-primary-tint/30' : ''
                      }`}
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(batch.batchId)}
                          aria-label={`Select batch ${batch.batchNo}`}
                          className="w-4 h-4 rounded border-border-architectural accent-primary cursor-pointer"
                        />
                      </td>

                      <td className="py-3 px-3.5">
                        <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                          {batch.medicineName}
                          {batch.strength ? ` · ${batch.strength}` : ''}
                        </span>
                        <span className="font-body text-[12px] text-muted-slate inline-flex items-center gap-1.5 mt-0.5">
                          <span>
                            {batch.dosageForm}
                            {batch.packSize ? ` · ${batch.packSize}` : ''}
                          </span>
                          {batch.storageType === 'COLD' && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0 rounded bg-cerulean-tint text-on-cerulean-tint font-label text-[10px] font-semibold">
                              <Snowflake size={10} className="text-cerulean-blue" aria-hidden="true" />
                              <span>2–8°C</span>
                            </span>
                          )}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-stone-surface border border-border-architectural font-label text-label-sm font-semibold text-ink-charcoal inline-block">
                          {batch.batchNo}
                        </span>
                        <span className="block font-body text-[11px] text-muted-slate mt-0.5">
                          {batch.rackLocation}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold ${expiryChip.className}`}
                        >
                          {expiryChip.text}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <div className="inline-flex items-center border border-border-architectural rounded bg-page-canvas">
                          <button
                            type="button"
                            onClick={() => onStepQty(batch, -1)}
                            disabled={batch.qty <= 0}
                            aria-label={`Decrease quantity for ${batch.batchNo}`}
                            className="adm-press w-7 h-7 inline-flex items-center justify-center text-ink-charcoal hover:bg-stone-surface hover:text-primary disabled:opacity-40 bg-transparent border-0 cursor-pointer"
                          >
                            <Minus size={13} aria-hidden="true" />
                          </button>
                          <span className="min-w-[40px] text-center px-2 py-0.5 font-label text-label-sm font-semibold border-x border-border-architectural tabular-nums">
                            {batch.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onStepQty(batch, 1)}
                            aria-label={`Increase quantity for ${batch.batchNo}`}
                            className="adm-press w-7 h-7 inline-flex items-center justify-center text-ink-charcoal hover:bg-stone-surface hover:text-primary bg-transparent border-0 cursor-pointer"
                          >
                            <Plus size={13} aria-hidden="true" />
                          </button>
                        </div>
                        <span className="block font-body text-[11px] text-muted-slate mt-0.5">
                          Reorder ≤ {batch.reorderLevel}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold whitespace-nowrap ${statusChip.className}`}
                        >
                          {statusChip.label}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 text-muted-slate whitespace-nowrap">
                        {formatDateDDMMMYYYY(batch.lastUpdatedAt)}
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditBatch(batch)}
                            className="adm-press px-2.5 py-1 rounded bg-stone-surface border border-border-architectural font-label text-label-sm font-semibold text-ink-charcoal hover:bg-primary-tint hover:text-on-primary-tint hover:border-primary/40 cursor-pointer"
                          >
                            Update
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBatch(batch)}
                            aria-label={`Delete batch ${batch.batchNo}`}
                            className="adm-press p-1.5 rounded bg-transparent border-0 text-muted-slate hover:bg-terracotta-tint hover:text-accent-terracotta-strong cursor-pointer"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Stacked Batch Cards (< lg, 320px safe) */}
          <div className="lg:hidden divide-y divide-border-architectural">
            {batches.map((batch) => {
              const isSelected = selectedIds.has(batch.batchId);
              const expiryChip = getExpiryChip(batch);
              const statusChip = getStockStatusChip(batch.stockStatus);

              return (
                <div
                  key={batch.batchId}
                  className={`adm-row p-4 flex flex-col gap-3 tabular-nums ${
                    isSelected ? 'bg-primary-tint/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(batch.batchId)}
                        aria-label={`Select batch ${batch.batchNo}`}
                        className="w-4 h-4 rounded border-border-architectural accent-primary mt-1 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                          {batch.medicineName}
                        </span>
                        <span className="font-body text-[12px] text-muted-slate block">
                          #{batch.batchNo} · {batch.rackLocation}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap shrink-0 ${statusChip.className}`}
                    >
                      {statusChip.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${expiryChip.className}`}
                    >
                      Exp: {expiryChip.text}
                    </span>

                    <div className="inline-flex items-center border border-border-architectural rounded bg-page-canvas">
                      <button
                        type="button"
                        onClick={() => onStepQty(batch, -1)}
                        disabled={batch.qty <= 0}
                        aria-label={`Decrease quantity for ${batch.batchNo}`}
                        className="adm-press w-7 h-7 inline-flex items-center justify-center text-ink-charcoal hover:text-primary bg-transparent border-0 cursor-pointer"
                      >
                        <Minus size={13} aria-hidden="true" />
                      </button>
                      <span className="min-w-[36px] text-center px-2 font-label text-label-sm font-semibold border-x border-border-architectural">
                        {batch.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onStepQty(batch, 1)}
                        aria-label={`Increase quantity for ${batch.batchNo}`}
                        className="adm-press w-7 h-7 inline-flex items-center justify-center text-ink-charcoal hover:text-primary bg-transparent border-0 cursor-pointer"
                      >
                        <Plus size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-architectural">
                    <span className="font-body text-[11px] text-muted-slate">
                      Updated {formatDateDDMMMYYYY(batch.lastUpdatedAt)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditBatch(batch)}
                        className="px-2.5 py-1 rounded bg-stone-surface border border-border-architectural font-label text-[11px] font-semibold text-ink-charcoal cursor-pointer"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBatch(batch)}
                        className="px-2 py-1 rounded bg-terracotta-tint border border-accent-terracotta/40 font-label text-[11px] font-semibold text-on-terracotta-tint cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
