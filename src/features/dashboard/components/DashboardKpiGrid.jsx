import { Link } from 'react-router-dom';
import { ADMIN_ROUTES } from '../../../core/config/routes';
import { AdminStaggerGrid, AdminStaggerItem, AnimatedCounter } from '../../../shared/animations';

function formatRenewalMonth(licences = []) {
  const sorted = [...licences]
    .filter((l) => l.validUntil)
    .sort((a, b) => new Date(a.validUntil) - new Date(b.validUntil));
  if (!sorted[0]?.validUntil) return 'Apr 2027';
  const d = new Date(sorted[0].validUntil);
  if (Number.isNaN(d.getTime())) return 'Apr 2027';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function DashboardKpiGrid({
  skuCount,
  batchCount,
  stockSummary,
  licenceSummary,
  licences,
  timeframe
}) {
  const deltaText =
    timeframe === '30d'
      ? `+${batchCount} batches audited (30d)`
      : timeframe === '7d'
      ? `+${Math.min(batchCount, 12)} batch updates (7d)`
      : `${batchCount} live FEFO batches`;

  const nextRenewal = formatRenewalMonth(licences);

  return (
    <section aria-label="Key Performance Indicators">
      <AdminStaggerGrid
        stagger={0.05}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6"
      >
        {/* 1. Total Active SKUs */}
        <AdminStaggerItem className="flex">
          <Link
            to={ADMIN_ROUTES.MEDICINES}
            className="adm-card adm-card-interactive group w-full bg-card-surface border border-border-architectural border-l-4 border-l-primary rounded-lg p-5 sm:p-6 flex flex-col gap-1.5 hover:border-primary/60"
          >
            <span className="font-label text-label-sm text-muted-slate">Total Active SKUs</span>
            <span className="font-display text-kpi-lg text-ink-charcoal">
              <AnimatedCounter value={skuCount} />
            </span>
            <span className="font-label text-label-sm font-medium text-primary tabular-nums mt-0.5">
              {deltaText}
            </span>
          </Link>
        </AdminStaggerItem>

        {/* 2. Low Stock Alerts */}
        <AdminStaggerItem className="flex">
          <Link
            to={ADMIN_ROUTES.INVENTORY}
            className="adm-card adm-card-interactive group w-full bg-card-surface border border-border-architectural border-l-4 border-l-amber-turmeric rounded-lg p-5 sm:p-6 flex flex-col gap-1.5 hover:border-amber-turmeric/70"
          >
            <span className="font-label text-label-sm text-muted-slate">Low Stock Alerts</span>
            <span className="font-display text-kpi-lg text-ink-charcoal">
              <AnimatedCounter value={stockSummary.lowStock + stockSummary.outOfStock} />
            </span>
            <span className="inline-flex w-fit px-2 py-0.5 rounded bg-amber-tint text-on-amber-tint font-label text-label-sm font-semibold mt-0.5">
              {stockSummary.lowStock + stockSummary.outOfStock > 0 ? 'Action Needed' : 'All Healthy'}
            </span>
          </Link>
        </AdminStaggerItem>

        {/* 3. Expiring in 30 Days */}
        <AdminStaggerItem className="flex">
          <Link
            to={ADMIN_ROUTES.INVENTORY}
            className="adm-card adm-card-interactive group w-full bg-card-surface border border-border-architectural border-l-4 border-l-accent-terracotta rounded-lg p-5 sm:p-6 flex flex-col gap-1.5 hover:border-accent-terracotta/70"
          >
            <span className="font-label text-label-sm text-muted-slate">Expiring in 30 Days</span>
            <span className="font-display text-kpi-lg text-ink-charcoal">
              <AnimatedCounter value={stockSummary.expiring30} suffix=" batches" />
            </span>
            <span className="inline-flex w-fit px-2 py-0.5 rounded bg-terracotta-tint text-on-terracotta-tint font-label text-label-sm font-semibold mt-0.5">
              {stockSummary.expiring30 > 0 ? 'Review Soon' : 'No Urgent Expiry'}
            </span>
          </Link>
        </AdminStaggerItem>

        {/* 4. Active Licences & Roster */}
        <AdminStaggerItem className="flex">
          <Link
            to={ADMIN_ROUTES.LICENCES}
            className="adm-card adm-card-interactive group w-full bg-card-surface border border-border-architectural border-l-4 border-l-cerulean-blue rounded-lg p-5 sm:p-6 flex flex-col gap-1.5 hover:border-cerulean-blue/70"
          >
            <span className="font-label text-label-sm text-muted-slate">
              Active Licences &amp; Roster
            </span>
            <span className="font-display text-kpi-lg text-ink-charcoal">
              <AnimatedCounter
                value={licenceSummary.validCount}
                suffix={`/${licenceSummary.total} Valid`}
              />
            </span>
            <span className="font-label text-label-sm text-muted-slate tabular-nums mt-0.5">
              Next renewal: {nextRenewal}
            </span>
          </Link>
        </AdminStaggerItem>
      </AdminStaggerGrid>
    </section>
  );
}
