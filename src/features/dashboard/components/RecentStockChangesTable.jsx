import { Link } from 'react-router-dom';
import { EXPIRY_BUCKETS, STOCK_STATUS } from '../../../core/config/constants';
import { ADMIN_ROUTES } from '../../../core/config/routes';

function formatTimeLabel(iso) {
  if (!iso) return 'Today';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Today';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

function getActionBadge(batch) {
  if (batch.stockStatus === STOCK_STATUS.OUT_OF_STOCK) {
    return {
      label: 'Out of Stock',
      className: 'bg-terracotta-tint text-on-terracotta-tint'
    };
  }
  if (batch.stockStatus === STOCK_STATUS.LOW_STOCK) {
    return {
      label: 'Low Stock',
      className: 'bg-amber-tint text-on-amber-tint'
    };
  }
  if (batch.expiryBucket === EXPIRY_BUCKETS.CRITICAL) {
    return {
      label: 'Near Expiry',
      className: 'bg-terracotta-tint text-on-terracotta-tint'
    };
  }
  if (batch.storageType === 'COLD') {
    return {
      label: 'Cold Verified',
      className: 'bg-cerulean-tint text-on-cerulean-tint'
    };
  }
  return {
    label: 'Updated',
    className: 'bg-primary-tint text-on-primary-tint'
  };
}

export default function RecentStockChangesTable({ batches = [] }) {
  const recentRows = [...batches]
    .sort((a, b) => new Date(b.lastUpdatedAt || 0) - new Date(a.lastUpdatedAt || 0))
    .slice(0, 5);

  return (
    <article className="flex-1 bg-card-surface border border-border-architectural rounded-lg overflow-hidden flex flex-col min-w-0">
      <div className="px-5 sm:px-6 py-4 border-b border-border-architectural flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-headline-sm text-ink-charcoal">Recent Stock Changes</h2>
        <Link
          to={ADMIN_ROUTES.INVENTORY}
          className="group inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary hover:underline"
        >
          <span>Open Inventory</span>
          <span aria-hidden="true" className="adm-arrow">→</span>
        </Link>
      </div>

      {/* Desktop / Tablet Compact Table */}
      <div className="hidden sm:block overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-surface border-b border-border-architectural font-label text-label-sm text-muted-slate">
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Medicine Name
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Batch No.
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Status
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold text-right">
                Qty
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold">
                Rack
              </th>
              <th scope="col" className="py-2.5 px-4 font-semibold text-right">
                Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-architectural font-body text-body-sm text-ink-charcoal tabular-nums">
            {recentRows.map((row) => {
              const badge = getActionBadge(row);
              return (
                <tr key={row.batchId} className="adm-row">
                  <td className="py-3 px-4 font-label text-label-md font-semibold text-ink-charcoal">
                    {row.medicineName}
                  </td>
                  <td className="py-3 px-4 text-muted-slate whitespace-nowrap">{row.batchNo}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td
                    className={`py-3 px-4 font-label text-label-md font-semibold text-right whitespace-nowrap ${
                      row.qty <= row.reorderLevel ? 'text-accent-terracotta-strong' : 'text-primary'
                    }`}
                  >
                    {row.qty}
                  </td>
                  <td className="py-3 px-4 text-muted-slate whitespace-nowrap">
                    {row.rackLocation}
                  </td>
                  <td className="py-3 px-4 text-muted-slate text-right whitespace-nowrap">
                    {formatTimeLabel(row.lastUpdatedAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Rows (< sm, 320px safe) */}
      <div className="sm:hidden divide-y divide-border-architectural">
        {recentRows.map((row) => {
          const badge = getActionBadge(row);
          return (
            <div key={row.batchId} className="adm-row p-4 flex flex-col gap-1.5 tabular-nums">
              <div className="flex items-start justify-between gap-2">
                <span className="font-label text-label-md font-semibold text-ink-charcoal">
                  {row.medicineName}
                </span>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full font-label text-label-sm font-semibold shrink-0 ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-body text-body-sm text-muted-slate">
                <span>
                  #{row.batchNo} · {row.rackLocation}
                </span>
                <span className="font-label font-semibold text-ink-charcoal">
                  Qty: {row.qty} · {formatTimeLabel(row.lastUpdatedAt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
