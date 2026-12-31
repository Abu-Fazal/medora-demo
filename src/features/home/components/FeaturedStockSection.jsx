import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STOCK_STATUS } from '../../../core/config/constants';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { formatINR } from '../../../core/utils/formatters';
import {
  CardReveal,
  CropTextReveal,
  ScrollStaggerGroup
} from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

function getSchedulePill(med) {
  if (med.schedule === 'H' || med.schedule === 'H1') {
    return {
      label: med.schedule === 'H1' ? 'Rx · Schedule H1' : 'Rx Required',
      variant: 'terracotta'
    };
  }
  if (med.dosageForm === 'Diagnostic Device') {
    return { label: 'OTC Diagnostic', variant: 'amber' };
  }
  if (med.categorySlug === 'vitamins-supplements') {
    return { label: 'OTC Supplement', variant: 'amber' };
  }
  return { label: 'OTC', variant: 'amber' };
}

function getStockPill(med) {
  const showQty = typeof med.qty === 'number';
  if (med.stockStatus === STOCK_STATUS.OUT_OF_STOCK) {
    return { label: 'Out of Stock', variant: 'stone' };
  }
  if (med.stockStatus === STOCK_STATUS.LOW_STOCK) {
    return {
      label: showQty ? `Low Stock · ${med.qty} left` : 'Low Stock',
      variant: 'amber'
    };
  }
  return {
    label: showQty ? `In Stock · ${med.qty} packs` : 'In Stock',
    variant: 'primary'
  };
}

export default function FeaturedStockSection({ copy, medicines = [] }) {
  const featured = medicines.filter((m) => m.featured).slice(0, 4);
  const items = featured.length > 0 ? featured : medicines.slice(0, 4);

  return (
    <section
      id="featured-stock"
      className="bg-stone-surface border-y border-border-architectural py-12 lg:py-16 2xl:py-20"
    >
      <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="min-w-0">
            <CardReveal y={16} duration={1.0}>
              <div className="inline-flex items-center gap-2 mb-1.5">
                <span className="w-2 h-2 rounded-full bg-primary inline-block shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-primary tabular-nums">
                  {copy?.subheading || 'Updated Today at 10:30 AM'}
                </span>
              </div>
            </CardReveal>
            <CropTextReveal
              as="h2"
              variant="heading"
              text={copy?.heading || 'Live Featured Stock'}
              className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
            />
          </div>

          <CardReveal y={18} duration={1.1} delay={0.1}>
            <Link
              to={PUBLIC_ROUTES.MEDICINES}
              className="group inline-flex items-center gap-1.5 font-label text-label-lg text-ink-charcoal hover:text-primary transition-colors duration-state-change shrink-0"
            >
              <span>View Full Medicine Listing</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-500 ease-out group-hover:translate-x-1"
              />
            </Link>
          </CardReveal>
        </div>

        <ScrollStaggerGroup
          selector=".stock-card"
          y={60}
          duration={1.65}
          stagger={0.1}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 2xl:gap-6 items-stretch"
        >
          {items.map((med) => {
            const sched = getSchedulePill(med);
            const stock = getStockPill(med);
            const sellingPrice = med.consumerSellingPrice || med.mrp;
            const hasDiscount = med.mrp && sellingPrice < med.mrp;

            return (
              <article
                key={med.medicineId}
                className="stock-card cb-bento-card group h-full flex flex-col justify-between bg-card-surface border border-border-architectural hover:border-primary/50 rounded-xl overflow-hidden p-4 gap-4 min-w-0"
              >
                <div className="flex flex-col gap-3.5">
                  {/* Cuberto 1.2s Counter-Scale Image Frame */}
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
                    <Badge variant={sched.variant}>{sched.label}</Badge>
                    <Badge variant={stock.variant} tabular>
                      {stock.label}
                    </Badge>
                  </div>

                  <div>
                    <Link
                      to={`/medicines/${med.medicineId}`}
                      className="hover:text-primary transition-colors"
                    >
                      <h3 className="font-display text-headline-sm text-ink-charcoal group-hover:text-primary transition-colors leading-snug">
                        {med.name}
                      </h3>
                    </Link>
                    <p className="font-body text-body-sm text-muted-slate mt-1 leading-relaxed">
                      {med.genericName} · {med.packSize}
                    </p>
                  </div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-architectural">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-headline-sm text-ink-charcoal tabular-nums">
                      {formatINR(sellingPrice)}
                    </span>
                    {hasDiscount && (
                      <span className="font-label text-label-sm text-muted-slate line-through tabular-nums">
                        {formatINR(med.mrp)}
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/medicines/${med.medicineId}`}
                    className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline shrink-0"
                  >
                    <span>View Details</span>
                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                      className="transition-transform duration-500 ease-out group-hover:translate-x-1"
                    />
                  </Link>
                </footer>
              </article>
            );
          })}
        </ScrollStaggerGroup>
      </div>
    </section>
  );
}
