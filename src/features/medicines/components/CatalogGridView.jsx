import { Link } from 'react-router-dom';
import { ArrowRight, Snowflake } from 'lucide-react';
import { STOCK_STATUS, STORAGE_TYPES } from '../../../core/config/constants';
import { formatINR } from '../../../core/utils/formatters';
import { CardReveal } from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

export function getClassBadge(med) {
  if (med.storageType === STORAGE_TYPES.COLD) {
    return { label: 'Cold Chain 2–8°C', variant: 'cerulean' };
  }
  if (med.schedule === 'H1') {
    return { label: 'Schedule H1', variant: 'terracotta' };
  }
  if (med.schedule === 'H') {
    return { label: 'Rx Required', variant: 'terracotta' };
  }
  if (med.dosageForm === 'Diagnostic Device') {
    return { label: 'OTC Device', variant: 'amber' };
  }
  return { label: 'OTC / No Rx', variant: 'primary' };
}

export function getStockBadge(med) {
  const showQty = typeof med.qty === 'number';
  if (med.stockStatus === STOCK_STATUS.OUT_OF_STOCK) {
    return { label: 'On Request · 24h', variant: 'stone', dot: false };
  }
  if (med.stockStatus === STOCK_STATUS.LOW_STOCK) {
    return {
      label: showQty ? `Low Stock · ${med.qty}` : 'Low Stock',
      variant: 'amber',
      dot: true
    };
  }
  return {
    label: showQty ? `In Stock · ${med.qty}` : 'In Stock',
    variant: 'primary',
    dot: true
  };
}

export default function CatalogGridView({ items = [], onCheckStore }) {
  const gridKey = items.map((m) => m.medicineId).join('|');

  return (
    <CardReveal
      key={gridKey}
      immediate
      y={36}
      duration={1.15}
      stagger={0.055}
      selector=".catalog-med-card"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 min-[2400px]:grid-cols-4 gap-5 items-stretch"
    >
      {items.map((med) => {
        const classBadge = getClassBadge(med);
        const stockBadge = getStockBadge(med);
        const displayPrice = med.consumerSellingPrice || med.mrp;
        const hasDiscount = med.mrp && displayPrice < med.mrp;

        return (
          <article
            key={med.medicineId}
            className="catalog-med-card cb-bento-card group h-full flex flex-col justify-between bg-card-surface border border-border-architectural hover:border-primary/50 rounded-xl p-4 gap-4 min-w-0"
          >
            <div className="flex flex-col gap-3">
              <Link
                to={`/medicines/${med.medicineId}`}
                data-cursor="VIEW"
                className="cb-media-card block bg-stone-surface rounded-lg aspect-[4/3] border border-border-architectural/60"
              >
                <img
                  src={med.imageUrl || '/images/med-augmentin.png'}
                  alt={`${med.name} pack`}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    if (e.currentTarget.getAttribute('src') !== '/images/med-augmentin.png') {
                      e.currentTarget.src = '/images/med-augmentin.png';
                    }
                  }}
                  className="cb-media-img w-full h-full object-cover"
                />
              </Link>

              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <Badge variant={classBadge.variant}>{classBadge.label}</Badge>
                <Badge variant={stockBadge.variant} dot={stockBadge.dot} tabular>
                  {stockBadge.label}
                </Badge>
              </div>

              <div className="min-w-0">
                <Link
                  to={`/medicines/${med.medicineId}`}
                  className="hover:text-primary transition-colors"
                >
                  <h2 className="font-display text-headline-sm text-ink-charcoal group-hover:text-primary transition-colors leading-snug">
                    {med.name}
                  </h2>
                </Link>
                <p className="font-body text-body-sm text-muted-slate mt-1 leading-relaxed">
                  {med.genericName}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-muted-slate font-label text-label-sm pt-2.5 border-t border-border-architectural">
                <span className="truncate">
                  {med.packSize} · {med.manufacturer.split(' ')[0]}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  {med.storageType === STORAGE_TYPES.COLD ? (
                    <>
                      <Snowflake size={12} className="text-cerulean-blue" aria-hidden="true" />
                      <span className="text-cerulean-strong">2°C–8°C</span>
                    </>
                  ) : (
                    <span>{med.dosageForm}</span>
                  )}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-border-architectural/60">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-headline-sm text-ink-charcoal tabular-nums">
                  {formatINR(displayPrice)}
                </span>
                {hasDiscount && (
                  <span className="font-label text-label-sm text-muted-slate line-through tabular-nums">
                    {formatINR(med.mrp)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onCheckStore?.(med)}
                  className="px-2.5 py-1.5 rounded border border-border-architectural bg-card-surface hover:bg-stone-surface font-label text-label-sm text-ink-charcoal transition-colors duration-state-change cursor-pointer"
                >
                  Check Store
                </button>
                <Link
                  to={`/medicines/${med.medicineId}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm transition-colors duration-state-change"
                >
                  <span>View Details</span>
                  <ArrowRight
                    size={13}
                    aria-hidden="true"
                    className="transition-transform duration-500 ease-out group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </CardReveal>
  );
}
