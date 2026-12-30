import { Search, X } from 'lucide-react';
import { STOCK_STATUS } from '../../../../core/config/constants';

export default function MedicineFiltersBar({
  query,
  onQueryChange,
  filters,
  onFilterChange,
  onResetFilters,
  categories = [],
  dosageForms = [],
  manufacturers = [],
  totalCount,
  filteredCount
}) {
  const hasActiveFilter =
    Boolean(query.trim()) ||
    Object.values(filters).some((val) => val && val !== 'ALL');

  return (
    <div className="bg-card-surface border border-border-architectural rounded-lg p-4 flex flex-col gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
        {/* Search Input */}
        <div className="sm:col-span-2 lg:col-span-4 relative">
          <Search
            size={15}
            className="text-muted-slate absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search Medicine, Brand, Generic, or Strength..."
            aria-label="Search Medicine, Brand, Generic, or Strength"
            className="w-full rounded border border-border-architectural bg-page-canvas pl-9 pr-8 py-1.5 font-body text-body-sm text-ink-charcoal placeholder:text-muted-slate focus:outline-none focus:border-primary focus:shadow-focus"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-slate hover:text-ink-charcoal bg-transparent border-0 p-1 cursor-pointer"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category */}
        <div className="lg:col-span-2">
          <select
            aria-label="Filter by Category"
            value={filters.categoryId}
            onChange={(e) => onFilterChange('categoryId', e.target.value)}
            className="w-full rounded border border-border-architectural bg-page-canvas px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Category: All</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Dosage Form */}
        <div className="lg:col-span-2">
          <select
            aria-label="Filter by Dosage Form"
            value={filters.dosageForm}
            onChange={(e) => onFilterChange('dosageForm', e.target.value)}
            className="w-full rounded border border-border-architectural bg-page-canvas px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Dosage Form: All</option>
            {dosageForms.map((form) => (
              <option key={form} value={form}>
                {form}
              </option>
            ))}
          </select>
        </div>

        {/* Schedule / Rx */}
        <div className="lg:col-span-2">
          <select
            aria-label="Filter by Rx Schedule"
            value={filters.schedule}
            onChange={(e) => onFilterChange('schedule', e.target.value)}
            className="w-full rounded border border-border-architectural bg-page-canvas px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Rx Schedule: All</option>
            <option value="OTC">OTC (No Rx)</option>
            <option value="H">Schedule H (Rx)</option>
            <option value="H1">Schedule H1</option>
          </select>
        </div>

        {/* Manufacturer */}
        <div className="lg:col-span-2">
          <select
            aria-label="Filter by Manufacturer"
            value={filters.manufacturer}
            onChange={(e) => onFilterChange('manufacturer', e.target.value)}
            className="w-full rounded border border-border-architectural bg-page-canvas px-2.5 py-1.5 font-body text-body-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Manufacturer: All</option>
            {manufacturers.map((mfr) => (
              <option key={mfr} value={mfr}>
                {mfr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bottom Row: Availability, Stock Status, Storage, Reset & Count */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-border-architectural">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by Availability"
            value={filters.availability}
            onChange={(e) => onFilterChange('availability', e.target.value)}
            className="rounded border border-border-architectural bg-page-canvas px-2.5 py-1 font-label text-label-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Availability: All</option>
            <option value="AVAILABLE">Available</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>

          <select
            aria-label="Filter by Stock Status"
            value={filters.stockStatus}
            onChange={(e) => onFilterChange('stockStatus', e.target.value)}
            className="rounded border border-border-architectural bg-page-canvas px-2.5 py-1 font-label text-label-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Stock Status: All</option>
            <option value={STOCK_STATUS.IN_STOCK}>In-Stock</option>
            <option value={STOCK_STATUS.LOW_STOCK}>Low Stock</option>
            <option value={STOCK_STATUS.OUT_OF_STOCK}>Out-of-Stock</option>
          </select>

          <select
            aria-label="Filter by Storage Type"
            value={filters.storageType}
            onChange={(e) => onFilterChange('storageType', e.target.value)}
            className="rounded border border-border-architectural bg-page-canvas px-2.5 py-1 font-label text-label-sm text-ink-charcoal focus:outline-none focus:border-primary"
          >
            <option value="ALL">Storage: All</option>
            <option value="ROOM">Room Temp (&lt;25°C)</option>
            <option value="COLD">Cold-Chain (2°C–8°C)</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-2.5 py-1 rounded bg-stone-surface border border-border-architectural font-label text-label-sm font-semibold text-primary hover:bg-primary-tint cursor-pointer transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>

        <span className="font-label text-label-sm text-muted-slate tabular-nums">
          Showing {filteredCount} of {totalCount} medicines
        </span>
      </div>
    </div>
  );
}
