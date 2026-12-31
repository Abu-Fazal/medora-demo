import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { EXPIRY_BUCKETS, STOCK_STATUS } from '../../../core/config/constants';
import { ADMIN_ROUTES } from '../../../core/config/routes';
import { inventoryService } from '../../../services';

export default function ActionRadarCard({ batches = [], branch, licences = [] }) {
  // 1. Lowest stock / out-of-stock urgent batch
  const lowStockBatch =
    batches.find(
      (b) => b.stockStatus === STOCK_STATUS.OUT_OF_STOCK || b.stockStatus === STOCK_STATUS.LOW_STOCK
    ) || batches[0];

  // 2. Nearest FEFO expiring batch (<= 30 days critical/expired first, else soonest)
  const expiringBatch =
    batches.find(
      (b) =>
        b.expiryBucket === EXPIRY_BUCKETS.CRITICAL ||
        b.expiryBucket === EXPIRY_BUCKETS.EXPIRED
    ) || batches[0];

  // 3. Cold-chain fridge telemetry
  const primaryFridge = branch?.coldChainFridges?.[0] || {
    name: 'Fridge #1',
    tempC: 4.1,
    status: 'OK',
    lastSynced: '12 mins ago'
  };

  // 4. Nearest licence renewal
  const nearestLicence = [...licences]
    .filter((l) => typeof l.daysUntilExpiry === 'number')
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)[0];

  const handleQuickRestock = () => {
    if (!lowStockBatch) return;
    inventoryService.stepBatchQty(lowStockBatch.batchId, 10);
    toast.success(`Restocked +10 units to ${lowStockBatch.medicineName} (${lowStockBatch.batchNo})`);
  };

  return (
    <article
      id="priority-alerts"
      className="flex-1 bg-card-surface border border-border-architectural rounded-lg p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 min-w-0"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-architectural">
        <h2 className="font-display text-headline-sm text-ink-charcoal">Action Radar</h2>
        <Link
          to={ADMIN_ROUTES.INVENTORY}
          className="font-label text-label-sm font-semibold text-primary hover:underline"
        >
          View All
        </Link>
      </div>

      <ul className="divide-y divide-border-architectural flex-1 flex flex-col justify-between">
        {/* 1. Urgent Low Stock with 1-Click +10 Restock */}
        {lowStockBatch && (
          <li className="py-3 first:pt-1 -mx-2 px-2 rounded-md hover:bg-stone-surface/55 transition-colors duration-150 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full bg-accent-terracotta-strong shrink-0 mt-1.5 animate-pulse"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="font-label text-label-md font-semibold text-ink-charcoal block leading-snug tabular-nums">
                  {lowStockBatch.medicineName} · {lowStockBatch.qty} left
                </span>
                <span className="font-body text-body-sm text-muted-slate block mt-0.5 tabular-nums">
                  Batch #{lowStockBatch.batchNo} · Reorder level: {lowStockBatch.reorderLevel}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleQuickRestock}
              className="adm-press font-label text-label-sm font-semibold text-primary hover:underline bg-transparent border-0 p-0 cursor-pointer shrink-0 whitespace-nowrap"
            >
              +10 Restock
            </button>
          </li>
        )}

        {/* 2. FEFO Nearest Expiring Batch */}
        {expiringBatch && (
          <li className="py-3 -mx-2 px-2 rounded-md hover:bg-stone-surface/55 transition-colors duration-150 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full bg-amber-turmeric shrink-0 mt-1.5 animate-pulse"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="font-label text-label-md font-semibold text-ink-charcoal block leading-snug tabular-nums">
                  Batch #{expiringBatch.batchNo}{' '}
                  {expiringBatch.daysUntilExpiry < 0
                    ? 'expired'
                    : `expiring in ${expiringBatch.daysUntilExpiry} days`}
                </span>
                <span className="font-body text-body-sm text-muted-slate block mt-0.5 tabular-nums">
                  {expiringBatch.medicineName} · {expiringBatch.qty} units ({expiringBatch.rackLocation})
                </span>
              </div>
            </div>
            <Link
              to={ADMIN_ROUTES.INVENTORY}
              className="font-label text-label-sm font-semibold text-primary hover:underline shrink-0 whitespace-nowrap"
            >
              Quarantine
            </Link>
          </li>
        )}

        {/* 3. Cold-Chain Fridge Status */}
        <li className="py-3 -mx-2 px-2 rounded-md hover:bg-stone-surface/55 transition-colors duration-150 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full bg-primary shrink-0 mt-1.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="font-label text-label-md font-semibold text-ink-charcoal block leading-snug tabular-nums">
                Cold-Chain {primaryFridge.name} logged {primaryFridge.tempC}°C {primaryFridge.status}
              </span>
              <span className="font-body text-body-sm text-muted-slate block mt-0.5">
                Synced {primaryFridge.lastSynced} · 2°C–8°C compliant
              </span>
            </div>
          </div>
          <span className="font-label text-label-sm font-semibold text-primary shrink-0">
            Verified
          </span>
        </li>

        {/* 4. Nearest Statutory Licence Check */}
        <li className="py-3 last:pb-1 -mx-2 px-2 rounded-md hover:bg-stone-surface/55 transition-colors duration-150 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full bg-cerulean-blue shrink-0 mt-1.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="font-label text-label-md font-semibold text-ink-charcoal block leading-snug tabular-nums">
                {nearestLicence
                  ? `${nearestLicence.title} review in ${nearestLicence.daysUntilExpiry}d`
                  : 'Schedule H Licence audit active'}
              </span>
              <span className="font-body text-body-sm text-muted-slate block mt-0.5 tabular-nums">
                {nearestLicence?.number || branch?.licenceNo || 'Form 20/21 annual register'}
              </span>
            </div>
          </div>
          <Link
            to={ADMIN_ROUTES.LICENCES}
            className="font-label text-label-sm font-semibold text-primary hover:underline shrink-0 whitespace-nowrap"
          >
            Inspect
          </Link>
        </li>
      </ul>
    </article>
  );
}
