import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { CalendarDays, FileSpreadsheet, Store, Tag } from 'lucide-react';
import { ADMIN_ROUTES } from '../../../core/config/routes';
import { storeService } from '../../../services';
import { ADMIN_MOTION } from '../../../shared/animations';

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
          className="adm-card adm-card-interactive adm-press group bg-stone-surface border border-border-architectural hover:border-primary rounded-lg p-4 text-left flex flex-col justify-between gap-3"
        >
          <FileSpreadsheet size={20} className="adm-icon text-primary shrink-0" aria-hidden="true" />
          <div>
            <span className="font-label text-label-md font-semibold text-ink-charcoal block truncate">
              Bulk Stock CSV
            </span>
            <span className="font-body text-body-sm text-muted-slate block mt-0.5">
              Sync supplier sheet
            </span>
          </div>
        </Link>

        {/* 2. Manage Pricing */}
        <Link
          to={ADMIN_ROUTES.PRICING}
          className="adm-card adm-card-interactive adm-press group bg-stone-surface border border-border-architectural hover:border-cerulean-blue rounded-lg p-4 text-left flex flex-col justify-between gap-3"
        >
          <Tag size={20} className="adm-icon text-cerulean-blue shrink-0" aria-hidden="true" />
          <div>
            <span className="font-label text-label-md font-semibold text-ink-charcoal block truncate">
              Manage Pricing
            </span>
            <span className="font-body text-body-sm text-muted-slate block mt-0.5">
              MRP, PTR &amp; discounts
            </span>
          </div>
        </Link>

        {/* 3. Update Duty Roster */}
        <Link
          to={ADMIN_ROUTES.PHARMACIST}
          className="adm-card adm-card-interactive adm-press group bg-stone-surface border border-border-architectural hover:border-amber-turmeric rounded-lg p-4 text-left flex flex-col justify-between gap-3"
        >
          <CalendarDays size={20} className="adm-icon text-amber-turmeric shrink-0" aria-hidden="true" />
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
          className={`adm-card adm-card-interactive adm-press group rounded-lg p-4 text-left border flex flex-col justify-between gap-3 cursor-pointer ${
            isOpen
              ? 'bg-primary-tint border-primary/35 hover:border-primary'
              : 'bg-terracotta-tint border-accent-terracotta/40 hover:border-accent-terracotta-strong'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <Store
              size={20}
              className={`adm-icon ${
                isOpen ? 'text-primary shrink-0' : 'text-accent-terracotta-strong shrink-0'
              }`}
              aria-hidden="true"
            />
            <motion.span
              key={isOpen ? 'open' : 'paused'}
              initial={{ scale: 0.88, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={ADMIN_MOTION.springSnappy}
              className={`px-2.5 py-0.5 rounded-full bg-card-surface border border-border-architectural font-label text-label-sm font-semibold ${
                isOpen ? 'text-primary' : 'text-accent-terracotta-strong'
              }`}
            >
              {isOpen ? 'Open' : 'Paused'}
            </motion.span>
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
