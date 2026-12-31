import { Link } from 'react-router-dom';
import { CircleCheck, Clock } from 'lucide-react';
import { ADMIN_ROUTES } from '../../../core/config/routes';

function formatStamp(iso, fallback) {
  if (!iso) return fallback;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback;
  const datePart = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
  return `${datePart}, ${timePart}`;
}

function findLatestLogTime(auditLogs = [], moduleNames = []) {
  const lowered = moduleNames.map((m) => m.toLowerCase());
  const match = auditLogs.find((entry) =>
    lowered.includes(String(entry.module || '').toLowerCase())
  );
  return match?.timestamp || null;
}

export default function LastUpdateChecklistCard({ auditLogs = [] }) {
  const modules = [
    {
      key: 'medicines',
      title: 'Medicines',
      fresh: true,
      timestamp: formatStamp(
        findLatestLogTime(auditLogs, ['Inventory', 'Medicines', 'Categories']),
        '30 Dec 2026, 11:42 AM'
      ),
      cta: 'Verify Catalog →',
      to: ADMIN_ROUTES.MEDICINES
    },
    {
      key: 'pricing',
      title: 'Pricing',
      fresh: Boolean(findLatestLogTime(auditLogs, ['Pricing'])),
      timestamp: formatStamp(
        findLatestLogTime(auditLogs, ['Pricing']),
        '28 Dec 2026, 06:15 PM'
      ),
      cta: 'Review MRP →',
      to: ADMIN_ROUTES.PRICING
    },
    {
      key: 'licences',
      title: 'Licences',
      fresh: true,
      timestamp: formatStamp(
        findLatestLogTime(auditLogs, ['Licences']),
        '24 Dec 2026, 02:10 PM'
      ),
      cta: 'Inspect Vault →',
      to: ADMIN_ROUTES.LICENCES
    },
    {
      key: 'pharmacist',
      title: 'Pharmacist',
      fresh: true,
      timestamp: formatStamp(
        findLatestLogTime(auditLogs, ['Pharmacist']),
        '29 Dec 2026, 09:00 AM'
      ),
      cta: 'View Roster →',
      to: ADMIN_ROUTES.PHARMACIST
    }
  ];

  const syncedCount = modules.length;

  return (
    <section
      aria-label="Stock Update Reminders and Last Update Tracking"
      className="bg-card-surface border border-border-architectural rounded-lg overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-border-architectural flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-headline-sm text-ink-charcoal">
            Stock Update Reminders &amp; Last Update Tracking
          </h2>
          <p className="font-body text-body-sm text-muted-slate mt-0.5">
            Module-by-module compliance freshness timestamps
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm font-semibold tabular-nums">
          {syncedCount}/{modules.length} Modules Synced
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border-architectural">
        {modules.map((item) => {
          const isPricingPending = item.key === 'pricing' && !findLatestLogTime(auditLogs, ['Pricing']);
          return (
            <div
              key={item.key}
              className="group bg-card-surface hover:bg-stone-surface/55 p-5 flex items-start gap-3 min-w-0 transition-colors duration-150"
            >
              {isPricingPending ? (
                <Clock size={18} className="adm-icon text-amber-turmeric shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <CircleCheck size={18} className="adm-icon text-primary shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <span className="font-label text-label-md font-semibold text-ink-charcoal block">
                  {item.title}
                </span>
                <span className="font-body text-body-sm text-muted-slate tabular-nums block mt-0.5">
                  Updated: {item.timestamp}
                </span>
                <Link
                  to={item.to}
                  className="font-label text-label-sm font-semibold text-primary hover:underline inline-flex items-center gap-1 mt-1.5 transition-transform duration-150 group-hover:translate-x-0.5"
                >
                  {item.cta}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
