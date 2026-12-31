import { CalendarCheck, Scale, ShieldCheck, Snowflake } from 'lucide-react';
import { CropTextReveal, ScrollStaggerGroup } from '../../../shared/animations';
import { Badge } from '../../../shared/ui';

const STANDARDS = [
  {
    eyebrow: 'Supply Chain',
    badgeVariant: 'primary',
    borderCls: 'border-l-primary',
    iconCls: 'text-primary',
    icon: ShieldCheck,
    title: 'Direct Authorized Distributors',
    body: 'Every SKU is procured exclusively from manufacturer-authorized C&F agents and stockists, eliminating grey-market or unverified intermediaries.'
  },
  {
    eyebrow: 'Biologics & Insulin',
    badgeVariant: 'cerulean',
    borderCls: 'border-l-cerulean-blue',
    iconCls: 'text-cerulean-blue',
    icon: Snowflake,
    title: 'Automated 2°C–8°C Cold Chain Logging',
    body: 'Continuous digital sensors record refrigerator temperatures at 5-minute intervals with instant SMS alerts and battery-backed power redundancy.'
  },
  {
    eyebrow: 'Inventory Hygiene',
    badgeVariant: 'amber',
    borderCls: 'border-l-amber-turmeric',
    iconCls: 'text-amber-turmeric',
    icon: CalendarCheck,
    title: 'Zero-Tolerance Expiry Screening',
    body: 'Our FEFO inventory engine automatically quarantines any batch within 90 days of expiry, ensuring patients always receive fresh, full-potency stock.'
  },
  {
    eyebrow: 'Clinical Ethics',
    badgeVariant: 'terracotta',
    borderCls: 'border-l-accent-terracotta',
    iconCls: 'text-accent-terracotta',
    icon: Scale,
    title: 'Prescription-First Schedule H Compliance',
    body: 'Antibiotics, cardiac drugs, and Schedule H/H1 therapies are dispensed strictly against valid registered medical practitioner prescriptions.'
  }
];

export default function QualityStandardsSection() {
  return (
    <section
      id="standards"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 py-12 lg:py-16 2xl:py-20"
    >
      <div className="mb-8">
        <CropTextReveal
          as="h2"
          variant="heading"
          text="Quality & Handling Standards"
          className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
        />
        <CropTextReveal
          as="p"
          variant="paragraph"
          delay={0.14}
          text="Four non-negotiable clinical protocols governing every strip, vial, and device we dispense."
          className="font-body text-body-md text-muted-slate mt-1.5"
        />
      </div>

      <ScrollStaggerGroup
        selector=".standard-card"
        y={56}
        duration={1.6}
        stagger={0.1}
        className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch"
      >
        {STANDARDS.map((item) => {
          const IconComp = item.icon;
          return (
            <article
              key={item.title}
              className={`standard-card cb-bento-card group bg-card-surface border border-border-architectural hover:border-primary/45 border-l-4 ${item.borderCls} rounded-xl p-5 sm:p-6 flex flex-col gap-3`}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant={item.badgeVariant}>{item.eyebrow}</Badge>
                <IconComp
                  size={20}
                  className={`${item.iconCls} shrink-0 transition-transform duration-500 ease-out group-hover:scale-110`}
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-display text-[20px] sm:text-headline-md text-ink-charcoal leading-snug">
                {item.title}
              </h3>
              <p className="font-body text-body-md text-muted-slate leading-relaxed">{item.body}</p>
            </article>
          );
        })}
      </ScrollStaggerGroup>
    </section>
  );
}
