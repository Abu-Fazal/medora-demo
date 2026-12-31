import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PUBLIC_ROUTES } from '../../../core/config/routes';
import { formatNumberIN } from '../../../core/utils/formatters';
import {
  CardReveal,
  CropTextReveal,
  ScrollStaggerGroup
} from '../../../shared/animations';

const TILE_STYLES = {
  'primary-tint': {
    card: 'bg-primary-tint border-border-architectural hover:border-primary',
    pill: 'bg-card-surface border-border-architectural text-on-primary-tint',
    title: 'text-on-primary-tint',
    desc: 'text-muted-slate',
    icon: 'text-on-primary-tint'
  },
  'amber-tint': {
    card: 'bg-amber-tint border-border-architectural hover:border-amber-turmeric',
    pill: 'bg-card-surface border-border-architectural text-on-amber-tint',
    title: 'text-on-amber-tint',
    desc: 'text-ink-charcoal',
    icon: 'text-on-amber-tint'
  },
  'cerulean-tint': {
    card: 'bg-cerulean-tint border-border-architectural hover:border-cerulean-blue',
    pill: 'bg-card-surface border-border-architectural text-on-cerulean-tint',
    title: 'text-on-cerulean-tint',
    desc: 'text-ink-charcoal',
    icon: 'text-on-cerulean-tint'
  },
  'stone-surface': {
    card: 'bg-stone-surface border-border-architectural hover:border-ink-charcoal',
    pill: 'bg-card-surface border-border-architectural text-ink-charcoal',
    title: 'text-ink-charcoal',
    desc: 'text-muted-slate',
    icon: 'text-ink-charcoal'
  },
  'terracotta-tint': {
    card: 'bg-terracotta-tint border-border-architectural hover:border-accent-terracotta',
    pill: 'bg-card-surface border-border-architectural text-on-terracotta-tint',
    title: 'text-on-terracotta-tint',
    desc: 'text-ink-charcoal',
    icon: 'text-on-terracotta-tint'
  },
  'forest-pine': {
    card: 'bg-forest-pine border-forest-pine hover:border-primary',
    pill: 'bg-primary border-transparent text-on-primary',
    title: 'text-on-forest-pine',
    desc: 'text-primary-tint',
    icon: 'text-on-forest-pine'
  }
};

// Asymmetric 12-column Bento layout: 5/4/3 then 4/4/4
const BENTO_SPANS = [
  'md:col-span-5 min-h-[160px] md:min-h-[195px] 2xl:min-h-[220px]',
  'md:col-span-4 min-h-[160px] md:min-h-[195px] 2xl:min-h-[220px]',
  'md:col-span-3 min-h-[160px] md:min-h-[195px] 2xl:min-h-[220px]',
  'md:col-span-4 min-h-[160px] md:min-h-[185px] 2xl:min-h-[210px]',
  'md:col-span-4 min-h-[160px] md:min-h-[185px] 2xl:min-h-[210px]',
  'md:col-span-4 min-h-[160px] md:min-h-[185px] 2xl:min-h-[210px]'
];

export default function CategoryBentoSection({ copy, categories = [] }) {
  const featuredCategories = categories.filter((c) => c.featuredOnHome).slice(0, 6);
  const tiles = featuredCategories.length > 0 ? featuredCategories : categories.slice(0, 6);

  return (
    <section
      id="medicines"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-12 lg:py-16 2xl:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="min-w-0">
          <CropTextReveal
            as="h2"
            variant="heading"
            text={copy?.heading || 'Shop by Health Category'}
            className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
          />
          <CropTextReveal
            as="p"
            variant="paragraph"
            delay={0.14}
            text={
              copy?.subheading || 'Browse clinically organized aisles with live counter inventory.'
            }
            className="font-body text-body-md text-muted-slate mt-1.5"
          />
        </div>

        <CardReveal y={20} duration={1.1} delay={0.1}>
          <Link
            to={PUBLIC_ROUTES.MEDICINES}
            className="group inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline shrink-0"
          >
            <span>Explore all 12,480+ SKUs</span>
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-500 ease-out group-hover:translate-x-1"
            />
          </Link>
        </CardReveal>
      </div>

      <ScrollStaggerGroup
        selector=".bento-tile"
        y={56}
        duration={1.6}
        stagger={0.09}
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 2xl:gap-6"
      >
        {tiles.map((cat, idx) => {
          const style = TILE_STYLES[cat.accentToken] || TILE_STYLES['stone-surface'];
          const spanClass = BENTO_SPANS[idx] || 'md:col-span-4 min-h-[180px]';
          const skuCount = cat.displaySkuCount || cat.liveSkuCount || 0;

          return (
            <div key={cat.categoryId} className={`bento-tile ${spanClass}`}>
              <Link
                to={`${PUBLIC_ROUTES.MEDICINES}?category=${encodeURIComponent(cat.categoryId)}`}
                data-cursor="BROWSE"
                className={`cb-bento-card h-full flex flex-col justify-between border rounded-xl p-5 sm:p-6 ${style.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full border font-label text-label-sm tabular-nums ${style.pill}`}
                  >
                    {formatNumberIN(skuCount)} SKUs
                  </span>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className={`cb-bento-arrow shrink-0 ${style.icon}`}
                  />
                </div>

                <div className="mt-6">
                  <h3 className={`font-display text-[20px] sm:text-headline-md leading-snug ${style.title}`}>
                    {cat.name}
                  </h3>
                  <p className={`font-body text-body-sm mt-1.5 leading-relaxed ${style.desc}`}>
                    {cat.description}
                  </p>
                </div>
              </Link>
            </div>
          );
        })}
      </ScrollStaggerGroup>
    </section>
  );
}
