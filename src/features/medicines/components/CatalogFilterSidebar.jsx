import { ChevronDown } from 'lucide-react';
import { RX_SCHEDULES, STOCK_STATUS, STORAGE_TYPES } from '../../../core/config/constants';

function FilterGroup({ title, defaultOpen = true, children }) {
  return (
    <details
      open={defaultOpen}
      className="group border-b border-border-architectural pb-4 last:border-b-0 last:pb-0"
    >
      <summary className="flex items-center justify-between cursor-pointer font-label text-label-md font-semibold text-ink-charcoal list-none select-none">
        <span>{title}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="text-muted-slate transition-transform duration-150 group-open:rotate-180 shrink-0"
        />
      </summary>
      <div className="flex flex-col gap-2.5 mt-3">{children}</div>
    </details>
  );
}

function CheckboxRow({ checked, onChange, label, count, badgeCls = '' }) {
  return (
    <label className="flex items-center justify-between gap-2 cursor-pointer group/item">
      <span className="flex items-center gap-2.5 min-w-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="w-4 h-4 rounded border-border-architectural text-primary accent-primary cursor-pointer shrink-0"
        />
        <span className="font-body text-body-sm text-ink-charcoal group-hover/item:text-primary transition-colors truncate">
          {label}
        </span>
      </span>
      {count !== undefined && (
        <span
          className={`shrink-0 font-label text-[11px] font-medium tabular-nums ${
            badgeCls ? `px-2 py-0.5 rounded-full ${badgeCls}` : 'text-muted-slate'
          }`}
        >
          {count}
        </span>
      )}
    </label>
  );
}

export default function CatalogFilterSidebar({
  filters,
  onToggleFacet,
  onResetAll,
  facetCounts,
  categories = [],
  manufacturers = [],
  dosageForms = [],
  activeFilterCount = 0
}) {
  const isChecked = (facet, val) => (filters[facet] || []).includes(val);

  const countFor = (facet, val) => facetCounts?.[facet]?.[String(val).toLowerCase()] || 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-border-architectural pb-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-headline-sm text-ink-charcoal">Filters</span>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-[11px] font-semibold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onResetAll}
          className="font-label text-label-sm text-primary hover:underline bg-transparent border-0 cursor-pointer p-0"
        >
          Reset all
        </button>
      </div>

      {/* 1. Availability */}
      <FilterGroup title="Availability" defaultOpen>
        <CheckboxRow
          checked={isChecked('stockStatus', STOCK_STATUS.IN_STOCK)}
          onChange={() => onToggleFacet('stockStatus', STOCK_STATUS.IN_STOCK)}
          label="In Stock"
          count={countFor('stockStatus', STOCK_STATUS.IN_STOCK)}
          badgeCls="bg-primary-tint text-on-primary-tint"
        />
        <CheckboxRow
          checked={isChecked('stockStatus', STOCK_STATUS.LOW_STOCK)}
          onChange={() => onToggleFacet('stockStatus', STOCK_STATUS.LOW_STOCK)}
          label="Low Stock"
          count={countFor('stockStatus', STOCK_STATUS.LOW_STOCK)}
          badgeCls="bg-amber-tint text-on-amber-tint"
        />
        <CheckboxRow
          checked={isChecked('stockStatus', STOCK_STATUS.OUT_OF_STOCK)}
          onChange={() => onToggleFacet('stockStatus', STOCK_STATUS.OUT_OF_STOCK)}
          label="On Request (24h)"
          count={countFor('stockStatus', STOCK_STATUS.OUT_OF_STOCK)}
          badgeCls="bg-stone-surface text-muted-slate border border-border-architectural"
        />
      </FilterGroup>

      {/* 2. Prescription Type */}
      <FilterGroup title="Prescription Type" defaultOpen>
        <CheckboxRow
          checked={isChecked('schedule', RX_SCHEDULES.OTC)}
          onChange={() => onToggleFacet('schedule', RX_SCHEDULES.OTC)}
          label="OTC / No Rx"
          count={countFor('schedule', RX_SCHEDULES.OTC)}
        />
        <CheckboxRow
          checked={isChecked('schedule', RX_SCHEDULES.H)}
          onChange={() => onToggleFacet('schedule', RX_SCHEDULES.H)}
          label="Schedule H / Rx"
          count={countFor('schedule', RX_SCHEDULES.H)}
        />
        <CheckboxRow
          checked={isChecked('schedule', RX_SCHEDULES.H1)}
          onChange={() => onToggleFacet('schedule', RX_SCHEDULES.H1)}
          label="Schedule H1"
          count={countFor('schedule', RX_SCHEDULES.H1)}
        />
      </FilterGroup>

      {/* 3. Storage Condition */}
      <FilterGroup title="Storage Condition" defaultOpen>
        <CheckboxRow
          checked={isChecked('storageType', STORAGE_TYPES.ROOM)}
          onChange={() => onToggleFacet('storageType', STORAGE_TYPES.ROOM)}
          label="Room Temp (<25°C)"
          count={countFor('storageType', STORAGE_TYPES.ROOM)}
        />
        <CheckboxRow
          checked={isChecked('storageType', STORAGE_TYPES.COLD)}
          onChange={() => onToggleFacet('storageType', STORAGE_TYPES.COLD)}
          label="Cold Chain (2–8°C)"
          count={countFor('storageType', STORAGE_TYPES.COLD)}
          badgeCls="bg-cerulean-tint text-on-cerulean-tint"
        />
      </FilterGroup>

      {/* 4. Dosage Form */}
      <FilterGroup title="Dosage Form" defaultOpen>
        {dosageForms.map((form) => (
          <CheckboxRow
            key={form}
            checked={isChecked('dosageForm', form)}
            onChange={() => onToggleFacet('dosageForm', form)}
            label={form}
            count={countFor('dosageForm', form)}
          />
        ))}
      </FilterGroup>

      {/* 5. Health Category */}
      <FilterGroup title="Health Category" defaultOpen={(filters.categoryId || []).length > 0}>
        {categories.map((cat) => (
          <CheckboxRow
            key={cat.categoryId}
            checked={isChecked('categoryId', cat.categoryId)}
            onChange={() => onToggleFacet('categoryId', cat.categoryId)}
            label={cat.name}
            count={countFor('categoryId', cat.categoryId)}
          />
        ))}
      </FilterGroup>

      {/* 6. Manufacturer */}
      <FilterGroup title="Manufacturer" defaultOpen={(filters.manufacturer || []).length > 0}>
        {manufacturers.map((mfr) => (
          <CheckboxRow
            key={mfr}
            checked={isChecked('manufacturer', mfr)}
            onChange={() => onToggleFacet('manufacturer', mfr)}
            label={mfr}
            count={countFor('manufacturer', mfr)}
          />
        ))}
      </FilterGroup>
    </div>
  );
}
