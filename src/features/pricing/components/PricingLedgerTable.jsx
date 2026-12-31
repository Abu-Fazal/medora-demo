import { FileText, History, Pencil, Search, X } from 'lucide-react';
import { formatDateDDMMMYYYY } from '../../../core/utils/formatters';
import { EmptyState } from '../../../shared/ui';

export default function PricingLedgerTable({
  items = [],
  categories = [],
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  activeHistoryMedId,
  onEditPrice,
  onOpenHistory,
  onResetFilters
}) {
  return (
    <section
      aria-label="Medicine Pricing Ledger"
      className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden"
    >
      {/* Inline Search + Category Filter Toolbar */}
      <div className="px-4 py-3 border-b border-border-architectural bg-page-canvas/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative w-full sm:w-[290px]">
            <Search
              size={14}
              className="text-muted-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search medicine, brand, or manufacturer..."
              aria-label="Search medicine pricing"
              className="w-full rounded border border-border-architectural bg-card-surface pl-8 pr-7 py-1.5 font-body text-body-sm text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-slate hover:text-ink-charcoal bg-transparent border-0 p-0.5 cursor-pointer"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter pricing by category"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="rounded border border-border-architectural bg-card-surface px-2.5 py-1.5 font-label text-label-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Category: All</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <span className="font-label text-label-sm text-muted-slate tabular-nums">
          Showing {items.length} SKU{items.length === 1 ? '' : 's'}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No pricing rows match your filter"
            description="Clear your search or category filter to view all priced medicines."
            actionLabel="Reset Pricing Filters"
            onAction={onResetFilters}
          />
        </div>
      ) : (
        <>
          {/* Desktop / Tablet High-Density Pricing Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Medicine Name &amp; Brand
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    MRP (₹)
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    Consumer Selling (₹)
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    PTR · Purchase (₹)
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    PTC · Patient (₹)
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    Discount
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    Last Updated
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border-architectural font-body text-[12px] text-ink-charcoal tabular-nums">
                {items.map((row) => {
                  const isActive = activeHistoryMedId === row.medicineId;
                  const savedRupees = Math.max(0, Number(row.mrp || 0) - Number(row.consumerSellingPrice || 0));

                  return (
                    <tr
                      key={row.medicineId}
                      className={`transition-colors ${
                        isActive ? 'bg-primary-tint/25' : 'hover:bg-stone-surface/65'
                      }`}
                    >
                      <td className="py-3 px-3.5">
                        <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
                          {row.medicineName}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[11px] text-muted-slate">
                            {row.manufacturer || row.brandName}
                          </span>
                          {row.manufacturerPriceListUrl && (
                            <span
                              title={row.manufacturerPriceListUrl}
                              className="inline-flex items-center gap-0.5 px-1.5 py-0 rounded bg-stone-surface border border-border-architectural font-label text-[10px] text-primary"
                            >
                              <FileText size={10} aria-hidden="true" />
                              <span>Rate Sheet</span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3.5 text-right font-label text-label-sm font-semibold whitespace-nowrap">
                        ₹{Number(row.mrp || 0).toFixed(2)}
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <span className="font-label text-label-sm font-semibold text-ink-charcoal block">
                          ₹{Number(row.consumerSellingPrice || 0).toFixed(2)}
                        </span>
                        {savedRupees > 0 && (
                          <span className="inline-block px-1.5 py-0 rounded bg-cerulean-tint text-on-cerulean-tint font-label text-[10px] font-medium mt-0.5">
                            Hospital Reported
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <span className="font-label text-label-sm text-ink-charcoal block">
                          ₹{Number(row.ptr || 0).toFixed(2)}
                        </span>
                        <span className="text-[10px] text-muted-slate block">Internal PTR</span>
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <span className="font-label text-label-sm text-ink-charcoal block">
                          ₹{Number(row.ptc || 0).toFixed(2)}
                        </span>
                        <span className="text-[10px] text-muted-slate block">Internal PTC</span>
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <span className="font-label text-label-sm font-semibold text-primary block">
                          {Number(row.discountPercent || 0).toFixed(1)}%
                        </span>
                        {savedRupees > 0 && (
                          <span className="text-[10px] text-muted-slate block">
                            -₹{savedRupees.toFixed(2)}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3.5 text-muted-slate whitespace-nowrap">
                        {formatDateDDMMMYYYY(row.lastUpdatedAt)}
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditPrice(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-stone-surface border border-border-architectural font-label text-[11px] font-semibold text-ink-charcoal hover:bg-primary-tint hover:text-on-primary-tint cursor-pointer transition-colors"
                          >
                            <Pencil size={11} aria-hidden="true" />
                            <span>Edit Price</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenHistory(row)}
                            aria-label={`Open price history for ${row.medicineName}`}
                            title="View Immutable Price History"
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded border font-label text-[11px] font-semibold cursor-pointer transition-colors ${
                              isActive
                                ? 'bg-primary text-on-primary border-primary'
                                : 'bg-card-surface border-border-architectural text-primary hover:bg-primary-tint'
                            }`}
                          >
                            <History size={13} aria-hidden="true" />
                            <span>History</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Stacked Cards (< lg, 320px safe) */}
          <div className="lg:hidden divide-y divide-border-architectural">
            {items.map((row) => (
              <div key={row.medicineId} className="p-4 flex flex-col gap-3 tabular-nums">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                      {row.medicineName}
                    </span>
                    <span className="font-body text-[12px] text-muted-slate block">
                      {row.manufacturer} · Updated {formatDateDDMMMYYYY(row.lastUpdatedAt)}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-[11px] font-semibold shrink-0">
                    {Number(row.discountPercent || 0).toFixed(1)}% off
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-stone-surface border border-border-architectural rounded p-2.5 text-[12px]">
                  <div>
                    <span className="text-[10px] text-muted-slate block">MRP</span>
                    <strong className="font-label text-ink-charcoal">
                      ₹{Number(row.mrp || 0).toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-slate block">Selling</span>
                    <strong className="font-label text-primary">
                      ₹{Number(row.consumerSellingPrice || 0).toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-slate block">PTR</span>
                    <strong className="font-label text-ink-charcoal">
                      ₹{Number(row.ptr || 0).toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-slate block">PTC</span>
                    <strong className="font-label text-ink-charcoal">
                      ₹{Number(row.ptc || 0).toFixed(2)}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEditPrice(row)}
                    className="px-3 py-1 rounded bg-stone-surface border border-border-architectural font-label text-label-sm font-semibold text-ink-charcoal cursor-pointer"
                  >
                    Edit Price
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenHistory(row)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded bg-primary text-on-primary font-label text-label-sm font-semibold border-0 cursor-pointer"
                  >
                    <History size={13} aria-hidden="true" />
                    <span>History</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
