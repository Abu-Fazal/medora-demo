import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { formatINR } from '../../../core/utils/formatters';
import { CropTextReveal, ScrollStaggerGroup } from '../../../shared/animations';

export default function RelatedMedicinesSection({ items = [] }) {
  if (!items.length) return null;

  return (
    <section className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <CropTextReveal
          as="h2"
          text="Frequently Dispensed Alongside"
          accentPhrase="Alongside"
          accentClassName="text-primary"
          className="font-display text-[22px] sm:text-headline-md text-ink-charcoal"
        />
        <Link
          to={PUBLIC_ROUTES.MEDICINES}
          className="group inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-primary hover:underline"
        >
          <span>Browse All Medicines</span>
          <ArrowRight size={15} aria-hidden="true" className="cb-bento-arrow" />
        </Link>
      </div>

      <ScrollStaggerGroup
        selector=".related-card"
        y={48}
        duration={1.5}
        stagger={0.1}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch"
      >
        {items.map((med) => {
          const displayPrice = med.consumerSellingPrice || med.mrp;
          return (
            <article
              key={med.medicineId}
              className="related-card cb-bento-card group h-full flex flex-col justify-between bg-card-surface border border-border-architectural hover:border-primary/45 rounded-lg p-4 gap-3 min-w-0"
            >
              <div>
                <Link
                  to={`/medicines/${med.medicineId}`}
                  data-cursor="VIEW"
                  className="cb-media-card block bg-stone-surface rounded-md overflow-hidden aspect-[4/3] mb-3 border border-border-architectural/60"
                >
                  <img
                    src={med.imageUrl || '/images/med-augmentin.png'}
                    alt={`${med.name} pack`}
                    loading="lazy"
                    onError={(e) => {
                      if (e.currentTarget.getAttribute('src') !== '/images/med-augmentin.png') {
                        e.currentTarget.src = '/images/med-augmentin.png';
                      }
                    }}
                    className="cb-media-img w-full h-full object-cover"
                  />
                </Link>
                <Link
                  to={`/medicines/${med.medicineId}`}
                  className="hover:text-primary transition-colors"
                >
                  <h3 className="font-display text-headline-sm text-ink-charcoal leading-snug">
                    {med.name}
                  </h3>
                </Link>
                <p className="font-body text-body-sm text-muted-slate mt-1 leading-relaxed">
                  {med.genericName}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-border-architectural">
                <span className="font-display text-headline-sm text-ink-charcoal tabular-nums">
                  {formatINR(displayPrice)}
                </span>
                <Link
                  to={`/medicines/${med.medicineId}`}
                  className="inline-flex items-center gap-1 font-label text-label-sm font-semibold text-primary hover:underline"
                >
                  <span>View</span>
                  <ArrowRight size={13} aria-hidden="true" className="cb-bento-arrow" />
                </Link>
              </div>
            </article>
          );
        })}
      </ScrollStaggerGroup>
    </section>
  );
}
