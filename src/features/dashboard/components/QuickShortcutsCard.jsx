import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, FileSpreadsheet, QrCode, Store } from 'lucide-react';
import { ADMIN_ROUTES } from '../../../core/config/routes';
import { storeService } from '../../../services';

export default function QuickShortcutsCard({ branch, activePharmacistCount = 3 }) {
  const isOpen = branch?.isOpenPublic !== false;

  const handleToggleStoreHours = () => {
    if (!branch?.branchId) return;
    const res = storeService.togglePublicOpenStatus(branch.branchId);
    if (res.ok) {
      const nextOpen = res.data?.isOpenPublic !== false;
      toast.success(
        nextOpen
          ? 'Storefront public counter set to Open Now'
          : 'Storefront public counter paused (synced to public website)'
      );
    }
  };

  return (
    <article className="flex-1 bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-architectural">
        <h2 className="font-display text-headline-sm text-ink-charcoal">Quick Shortcuts</h2>
        <span className="font-label text-label-sm text-muted-slate">Live Controls</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
        {/* 1. Bulk Stock CSV */}
        <Link
          to={`${ADMIN_ROUTES.INVENTORY}?tab=import`}
          className="bg-stone-surface border border-border-architectural hover:border-primary rounded-lg p-4 text-left transition-colors flex flex-col justify-between gap-3"
        >
          <FileSpreadsheet size={20} className="text-primary shrink-0" aria-hidden="true" />
          <div>
            <span className="font-label text-label-md font-semibold text-ink-charcoal block truncate">
              Bulk Stock CSV
            </span>
            <span className="font-body text-body-sm text-muted-slate block mt-0.5">
              Sync supplier sheet
            </span>
          </div>
        </Link>

        {/* 2. Print Counter QR */}
        <Link
          to={ADMIN_ROUTES.QR_CODE}
          className="bg-stone-surface border border-border-architectural hover:border-cerulean-blue rounded-lg p-4 text-left transition-colors flex flex-col justify-between gap-3"
        >
          <QrCode size={20} className="text-cerulean-blue shrink-0" aria-hidden="true" />
          <div>
            <span className="font-label text-label-md font-semibold text-ink-charcoal block truncate">
              Print Counter QR
            </span>
            <span className="font-body text-body-sm text-muted-slate block mt-0.5">
              WhatsApp Rx desk
            </span>
          </div>
        </Link>

        {/* 3. Update Duty Roster */}
        <Link
          to={ADMIN_ROUTES.PHARMACIST}
          className="bg-stone-surface border border-border-architectural hover:border-amber-turmeric rounded-lg p-4 text-left transition-colors flex flex-col justify-between gap-3"
        >
          <CalendarDays size={20} className="text-amber-turmeric shrink-0" aria-hidden="true" />
          <div>
            <span className="font-label text-label-md font-semibold text-ink-charcoal block truncate">
              Update Duty Roster
            </span>
            <span className="font-body text-body-sm text-muted-slate block mt-0.5 tabular-nums">
              {activePharmacistCount} pharmacists active
            </span>
          </div>
        </Link>

        {/* 4. Live Store Hours Toggle */}
        <button
          type="button"
          onClick={handleToggleStoreHours}
          aria-pressed={isOpen}
          className={`rounded-lg p-4 text-left border transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
            isOpen
              ? 'bg-primary-tint border-primary/35 hover:border-primary'
              : 'bg-terracotta-tint border-accent-terracotta/40 hover:border-accent-terracotta-strong'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <Store
              size={20}
              className={isOpen ? 'text-primary shrink-0' : 'text-accent-terracotta-strong shrink-0'}
              aria-hidden="true"
            />
            <span
              className={`px-2.5 py-0.5 rounded-full bg-card-surface border border-border-architectural font-label text-label-sm font-semibold ${
                isOpen ? 'text-primary' : 'text-accent-terracotta-strong'
              }`}
            >
              {isOpen ? 'Open' : 'Paused'}
            </span>
          </div>
          <div>
            <span
              className={`font-label text-label-md font-semibold block truncate ${
                isOpen ? 'text-on-primary-tint' : 'text-on-terracotta-tint'
              }`}
            >
              Store Hours Toggle
            </span>
            <span className="font-body text-body-sm text-ink-charcoal block mt-0.5">
              {isOpen ? 'Public status live' : 'Public counter paused'}
            </span>
          </div>
        </button>
      </div>
    </article>
  );
}
