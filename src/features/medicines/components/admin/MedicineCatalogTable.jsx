import { Eye, EyeOff, Pencil, Snowflake, Trash2, X } from 'lucide-react';
import { STOCK_STATUS } from '../../../../core/config/constants';
import { EmptyState } from '../../../../shared/ui';

function getStockPill(status, qty) {
  if (status === STOCK_STATUS.OUT_OF_STOCK) {
    return {
      label: 'Out-of-Stock',
      className: 'bg-terracotta-tint text-on-terracotta-tint'
    };
  }
  if (status === STOCK_STATUS.LOW_STOCK) {
    return {
      label: `Low (${qty})`,
      className: 'bg-amber-tint text-on-amber-tint'
    };
  }
  return {
    label: `In-Stock (${qty})`,
    className: 'bg-primary-tint text-on-primary-tint'
  };
}

function getSchedulePill(schedule) {
  if (schedule === 'H1') return 'bg-terracotta-tint text-on-terracotta-tint';
  if (schedule === 'H') return 'bg-amber-tint text-on-amber-tint';
  return 'bg-stone-surface text-ink-charcoal';
}

export default function MedicineCatalogTable({
  medicines = [],
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onClearSelection,
  onToggleAvailability,
  onTogglePublicVisible,
  onEdit,
  onDelete,
  onBulkAction,
  onResetFilters
}) {
  const allSelected =
    medicines.length > 0 && medicines.every((m) => selectedIds.has(m.medicineId));
  const selectedCount = selectedIds.size;

  if (medicines.length === 0) {
    return (
      <EmptyState
        title="No matching medicines found"
        description="Try clearing your search query or adjusting the category, dosage form, or stock filters."
        actionLabel="Reset All Filters"
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 min-w-0">
      <div className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden">
        {/* Desktop / Tablet High-Density Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
                <th scope="col" className="py-2.5 px-3 w-9">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={onToggleSelectAll}
                    aria-label="Select all visible medicines"
                    className="w-4 h-4 rounded border-border-architectural accent-primary cursor-pointer"
                  />
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold">
                  Medicine
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold">
                  Generic / Salt
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold">
                  Strength &amp; Form
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold">
                  Category
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">
                  MRP
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold">
                  Availability
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold">
                  Public
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold">
                  Stock
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border-architectural font-body text-[12px] text-ink-charcoal tabular-nums">
              {medicines.map((med) => {
                const isSelected = selectedIds.has(med.medicineId);
                const stockPill = getStockPill(med.stockStatus, med.qty ?? 0);
                const isAvail = med.isAvailable !== false;
                const isPublic = med.publicVisible !== false;

                return (
                  <tr
                    key={med.medicineId}
                    className={`transition-colors ${
                      isSelected ? 'bg-primary-tint/30' : 'hover:bg-stone-surface/60'
                    }`}
                  >
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(med.medicineId)}
                        aria-label={`Select ${med.name}`}
                        className="w-4 h-4 rounded border-border-architectural accent-primary cursor-pointer"
                      />
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5 min-w-[175px]">
                        <img
                          src={med.imageUrl || '/images/med-augmentin.png'}
                          onError={(e) => {
                            e.currentTarget.src = '/images/med-augmentin.png';
                          }}
                          alt={med.name}
                          className="w-9 h-9 rounded object-cover border border-border-architectural shrink-0 bg-stone-surface"
                        />
                        <div className="min-w-0">
                          <span className="font-label text-label-sm font-semibold text-ink-charcoal block truncate">
                            {med.name}
                          </span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`px-1.5 py-0 rounded text-[10px] font-label font-semibold ${getSchedulePill(
                                med.schedule
                              )}`}
                            >
                              {med.schedule === 'OTC' ? 'OTC' : `Rx ${med.schedule}`}
                            </span>
                            <span className="text-[11px] text-muted-slate truncate">
                              {med.manufacturer}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-muted-slate max-w-[180px]">
                      <span className="line-clamp-2 leading-snug">{med.genericName}</span>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-label font-semibold text-ink-charcoal block">
                        {med.strength}
                      </span>
                      <span className="text-[11px] text-muted-slate inline-flex items-center gap-1">
                        <span>{med.dosageForm}</span>
                        {med.storageType === 'COLD' && (
                          <Snowflake
                            size={11}
                            className="text-cerulean-blue shrink-0"
                            title="2°C–8°C Cold-Chain"
                            aria-label="Cold-chain"
                          />
                        )}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-muted-slate whitespace-nowrap">
                      {med.categoryName}
                    </td>

                    <td className="py-2.5 px-3 text-right font-label text-label-sm font-semibold text-ink-charcoal whitespace-nowrap">
                      ₹{Number(med.mrp || 0).toFixed(2)}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isAvail}
                        onClick={() => onToggleAvailability(med)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold border-0 cursor-pointer transition-colors ${
                          isAvail
                            ? 'bg-primary-tint text-on-primary-tint hover:opacity-85'
                            : 'bg-stone-surface text-muted-slate hover:text-ink-charcoal'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isAvail ? 'bg-primary' : 'bg-muted-slate'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{isAvail ? 'Available' : 'Unavailable'}</span>
                      </button>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onTogglePublicVisible(med)}
                        aria-label={
                          isPublic
                            ? `Hide ${med.name} on public website`
                            : `Show ${med.name} on public website`
                        }
                        title={isPublic ? 'Visible on /medicines' : 'Hidden on /medicines'}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-label text-[11px] font-medium cursor-pointer transition-colors ${
                          isPublic
                            ? 'bg-card-surface border-border-architectural text-primary hover:bg-primary-tint'
                            : 'bg-stone-surface border-border-architectural text-muted-slate hover:text-ink-charcoal'
                        }`}
                      >
                        {isPublic ? (
                          <Eye size={12} aria-hidden="true" />
                        ) : (
                          <EyeOff size={12} aria-hidden="true" />
                        )}
                        <span>{isPublic ? 'Live' : 'Hidden'}</span>
                      </button>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold ${stockPill.className}`}
                      >
                        {stockPill.label}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(med)}
                          aria-label={`Edit ${med.name}`}
                          className="p-1.5 rounded bg-transparent border-0 text-muted-slate hover:bg-stone-surface hover:text-ink-charcoal cursor-pointer transition-colors"
                        >
                          <Pencil size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(med)}
                          aria-label={`Delete ${med.name}`}
                          className="p-1.5 rounded bg-transparent border-0 text-muted-slate hover:bg-terracotta-tint hover:text-accent-terracotta-strong cursor-pointer transition-colors"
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

        {/* Mobile / Tablet Stacked Cards (< lg, 320px safe) */}
        <div className="lg:hidden divide-y divide-border-architectural">
          {medicines.map((med) => {
            const isSelected = selectedIds.has(med.medicineId);
            const stockPill = getStockPill(med.stockStatus, med.qty ?? 0);
            const isAvail = med.isAvailable !== false;
            const isPublic = med.publicVisible !== false;

            return (
              <div
                key={med.medicineId}
                className={`p-4 flex flex-col gap-3 ${isSelected ? 'bg-primary-tint/25' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(med.medicineId)}
                      aria-label={`Select ${med.name}`}
                      className="w-4 h-4 rounded border-border-architectural accent-primary mt-1 shrink-0"
                    />
                    <img
                      src={med.imageUrl || '/images/med-augmentin.png'}
                      onError={(e) => {
                        e.currentTarget.src = '/images/med-augmentin.png';
                      }}
                      alt={med.name}
                      className="w-10 h-10 rounded object-cover border border-border-architectural shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                        {med.name}
                      </span>
                      <span className="font-body text-[12px] text-muted-slate block">
                        {med.genericName} · {med.strength} ({med.dosageForm})
                      </span>
                    </div>
                  </div>
                  <span className="font-label text-label-md font-semibold text-ink-charcoal tabular-nums shrink-0">
                    ₹{Number(med.mrp || 0).toFixed(0)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-architectural">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleAvailability(med)}
                      className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold border-0 cursor-pointer ${
                        isAvail
                          ? 'bg-primary-tint text-on-primary-tint'
                          : 'bg-stone-surface text-muted-slate'
                      }`}
                    >
                      {isAvail ? 'Available' : 'Unavailable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePublicVisible(med)}
                      className="px-2 py-0.5 rounded border border-border-architectural bg-card-surface font-label text-[11px] text-ink-charcoal cursor-pointer"
                    >
                      {isPublic ? 'Public: Live' : 'Public: Hidden'}
                    </button>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold tabular-nums ${stockPill.className}`}
                    >
                      {stockPill.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(med)}
                      className="px-2.5 py-1 rounded border border-border-architectural bg-stone-surface font-label text-[11px] font-semibold text-ink-charcoal cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(med)}
                      className="px-2 py-1 rounded border border-accent-terracotta/40 bg-terracotta-tint font-label text-[11px] font-semibold text-on-terracotta-tint cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dark Pine Bulk Action Bar */}
      {selectedCount > 0 && (
        <div
          role="region"
          aria-label="Bulk Medicine Actions"
          className="bg-forest-pine text-on-forest-pine rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 border border-primary/40 shadow-popover"
        >
          <div className="flex items-center gap-2.5">
            <span className="font-label text-label-md font-semibold tabular-nums">
              {selectedCount} medicine{selectedCount === 1 ? '' : 's'} selected
            </span>
            <button
              type="button"
              onClick={onClearSelection}
              aria-label="Clear selected medicines"
              className="inline-flex items-center gap-1 text-[12px] font-label text-primary-tint hover:text-on-forest-pine bg-transparent border-0 p-0 cursor-pointer"
            >
              <X size={13} aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onBulkAction('AVAILABLE')}
              className="px-3 py-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm font-semibold border-0 cursor-pointer transition-colors"
            >
              Mark Available
            </button>
            <button
              type="button"
              onClick={() => onBulkAction('UNAVAILABLE')}
              className="px-3 py-1.5 rounded bg-forest-pine-hover hover:bg-primary/40 border border-primary/50 text-on-forest-pine font-label text-label-sm font-semibold cursor-pointer transition-colors"
            >
              Mark Unavailable
            </button>
            <button
              type="button"
              onClick={() => onBulkAction('HIDE_PUBLIC')}
              className="px-3 py-1.5 rounded bg-forest-pine-hover hover:bg-primary/40 border border-primary/50 text-primary-tint font-label text-label-sm font-semibold cursor-pointer transition-colors"
            >
              Hide on Public
            </button>
            <button
              type="button"
              onClick={() => onBulkAction('DELETE')}
              className="px-3 py-1.5 rounded bg-accent-terracotta-strong hover:bg-accent-terracotta-hover text-on-accent-terracotta font-label text-label-sm font-semibold border-0 cursor-pointer transition-colors"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
