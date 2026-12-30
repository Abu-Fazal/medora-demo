import { Building2, Trash2 } from 'lucide-react';
import { Toggle } from '../../../../shared/ui';

export default function BranchSwitcherBar({
  branches = [],
  activeBranch,
  onSelectBranch,
  onOpenAddModal,
  onTogglePublicOpen,
  onRequestDeleteBranch
}) {
  const isOpen = activeBranch?.isOpenPublic !== false;
  const canDelete = Boolean(activeBranch && !activeBranch.isPrimary && branches.length > 1);

  return (
    <section
      aria-label="Multi-Branch Switcher"
      className="bg-card-surface border border-border-architectural rounded-lg px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <label
          htmlFor="branch-switcher-select"
          className="font-label text-label-sm font-semibold text-muted-slate shrink-0"
        >
          Active Branch ({branches.length}):
        </label>

        <select
          id="branch-switcher-select"
          aria-label="Switch active pharmacy branch"
          value={activeBranch?.branchId || ''}
          onChange={(e) => onSelectBranch(e.target.value)}
          className="max-w-full rounded border border-border-architectural bg-stone-surface px-3 py-1.5 font-label text-label-sm font-semibold text-ink-charcoal focus:outline-none focus:border-primary focus:shadow-focus cursor-pointer tabular-nums"
        >
          {branches.map((b, idx) => (
            <option key={b.branchId} value={b.branchId}>
              {b.isPrimary ? 'Main Branch' : `Branch ${idx + 1}`} · {b.shortName || b.name} (
              {b.licenceNo || 'Pending DL'})
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-surface border border-border-architectural">
          <span
            className={`w-2 h-2 rounded-full ${
              isOpen ? 'bg-primary' : 'bg-accent-terracotta-strong'
            }`}
            aria-hidden="true"
          />
          <span className="font-label text-label-sm font-medium text-ink-charcoal">
            {isOpen ? 'Counter Open' : 'Counter Paused'}
          </span>
          <Toggle
            checked={isOpen}
            onChange={onTogglePublicOpen}
            ariaLabel="Toggle public counter open status"
          />
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-architectural bg-card-surface font-label text-label-sm font-semibold text-primary hover:bg-primary-tint transition-colors cursor-pointer"
        >
          <Building2 size={15} aria-hidden="true" />
          <span>+ Add Branch</span>
        </button>

        {canDelete && (
          <button
            type="button"
            onClick={onRequestDeleteBranch}
            aria-label={`Delete ${activeBranch.shortName || activeBranch.name}`}
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-border-architectural bg-card-surface text-muted-slate hover:text-accent-terracotta-strong hover:border-accent-terracotta/50 hover:bg-terracotta-tint transition-colors cursor-pointer"
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
