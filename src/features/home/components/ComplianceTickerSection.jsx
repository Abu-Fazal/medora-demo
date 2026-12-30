import { QrCode, Scale, Snowflake, Star } from 'lucide-react';
import { AnimatedCounter, InfiniteMarquee } from '../../../shared/animations';

const COMPLIANCE_PARTNERS = [
  'Form 20 & 21B Verified Dispensary',
  'GSK Authorized Stockist',
  'Sanofi 2°C-8°C Cold-Chain Partner',
  'Cipla & Sun Pharma Direct Supply',
  'Roche Diabetes Care Strips',
  'Alkem & Abbott Genuine Batches',
  'Computerized GST & Expiry Billing',
  'Schedule H & H1 Statutory Register'
];

export default function ComplianceTickerSection({ branch, licenceSummary }) {
  const fridgeTemp = branch?.coldChainFridges?.[0]?.tempC;
  const activeLicences = licenceSummary?.validCount || 4;

  return (
    <section
      aria-label="Compliance and Live Metrics"
      className="bg-forest-pine text-on-forest-pine border-y border-border-architectural"
    >
      {/* 4-Column Authority Metrics Bar */}
      <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-primary/40 sm:gap-y-5 lg:gap-y-0">
        <div className="flex items-start sm:items-center gap-3.5 py-3 sm:py-1 sm:pr-4 lg:pr-6">
          <Scale size={22} className="text-primary-tint shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display text-[16px] sm:text-headline-sm text-on-forest-pine tabular-nums leading-snug">
              Form 20B &amp; 21B Active
            </p>
            <p className="font-body text-body-sm text-primary-tint tabular-nums mt-0.5">
              {activeLicences} NCT Delhi Drug Control Licences
            </p>
          </div>
        </div>

        <div className="flex items-start sm:items-center gap-3.5 py-3 sm:py-1 sm:pl-4 lg:px-6">
          <QrCode size={22} className="text-primary-tint shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display text-[16px] sm:text-headline-sm text-on-forest-pine tabular-nums leading-snug">
              <AnimatedCounter value={100} suffix="%" /> Batch-Tracked Stock
            </p>
            <p className="font-body text-body-sm text-primary-tint mt-0.5">
              Expiry &amp; GST invoice on every pack
            </p>
          </div>
        </div>

        <div className="flex items-start sm:items-center gap-3.5 py-3 sm:py-1 sm:pr-4 lg:px-6">
          <Snowflake size={22} className="text-cerulean-tint shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display text-[16px] sm:text-headline-sm text-on-forest-pine tabular-nums leading-snug">
              2°C–8°C Cold Chain Monitored
            </p>
            <p className="font-body text-body-sm text-primary-tint tabular-nums mt-0.5">
              {fridgeTemp
                ? `Live Fridge #1 at ${fridgeTemp}°C · Logger OK`
                : 'Continuous digital logger backup'}
            </p>
          </div>
        </div>

        <div className="flex items-start sm:items-center gap-3.5 py-3 sm:py-1 sm:pl-4 lg:pl-6">
          <Star size={22} className="text-amber-tint shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display text-[16px] sm:text-headline-sm text-on-forest-pine tabular-nums leading-snug">
              4.9★ (<AnimatedCounter value={2340} suffix="+" /> Verified Reviews)
            </p>
            <p className="font-body text-body-sm text-primary-tint mt-0.5">
              Neighborhood patient rating
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Pause-on-Hover Compliance & Authorized Supply Marquee */}
      <div className="border-t border-primary/25 py-2.5 bg-forest-pine-hover/40">
        <InfiniteMarquee speed={34}>
          {COMPLIANCE_PARTNERS.map((item) => (
            <div
              key={item}
              className="inline-flex items-center gap-3 px-6 font-label text-label-sm text-primary-tint whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
        </InfiniteMarquee>
      </div>
    </section>
  );
}
