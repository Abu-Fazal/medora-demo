import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CropTextReveal,
  MOTION_EASE,
  ScrollStaggerGroup
} from '../../../shared/animations';

export default function StoryTimelineSection({ branch }) {
  const [activeYear, setActiveYear] = useState('2011');
  const licenceCode = branch?.licenceNo || 'DL-ND/20/2026/048192';

  const milestones = [
    {
      year: '2011',
      title: 'Founded in GK-II',
      summary: 'Opened as a 400 sq. ft. family chemist shop with Form 20/21 retail licensing.',
      detail:
        "Dr. Rajesh Verma established Medora's first counter at M-14 Greater Kailash Part II with a strict rule: zero unverified wholesale sourcing.",
      code: 'DL-20/ND/2011'
    },
    {
      year: '2016',
      title: '2°C–8°C Cold Chain',
      summary:
        'Installed dual-compressor medical refrigerators with continuous digital thermal logs.',
      detail:
        'Upgraded to hospital-grade 2°C to 8°C cold-chain refrigeration with automated digital logging for insulin pens, vaccines, and biologic therapies.',
      code: 'COLD-CHAIN-ISO'
    },
    {
      year: '2021',
      title: '45-Min Local Dispatch',
      summary:
        'Launched insulated rider delivery for chronic-care refills across South Delhi.',
      detail:
        'Introduced 45-minute insulated rider dispatch across South Delhi, serving senior citizens and chronic-care households with sealed batch invoices.',
      code: 'DISPATCH-GK2'
    },
    {
      year: '2026',
      title: 'Live Digital Catalog',
      summary:
        'Real-time batch & salt lookup across 12,480+ verified SKUs synced every 10 mins.',
      detail:
        'Launched our live digital stock and salt-composition catalog synced every 10 minutes across 12,480+ verified SKUs with transparent Form 20/21 records.',
      code: `DL-20/21B: ${licenceCode}`
    }
  ];

  const current = milestones.find((m) => m.year === activeYear) || milestones[0];

  return (
    <section className="bg-stone-surface border-y border-border-architectural py-12 lg:py-16 2xl:py-20">
      <div className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="min-w-0">
            <CropTextReveal
              as="h2"
              variant="heading"
              text="Our Story: 2011 to 2026"
              accentPhrase="2011 to 2026"
              accentClassName="text-primary"
              className="font-display text-[26px] sm:text-headline-lg-mobile lg:text-headline-lg 2xl:text-[40px] leading-[1.2] text-ink-charcoal"
            />
            <CropTextReveal
              as="p"
              variant="paragraph"
              delay={0.14}
              text="From a single neighborhood chemist counter to a cold-chain verified digital apothecary."
              className="font-body text-body-md text-muted-slate mt-1.5"
            />
          </div>
          <span className="font-label text-label-sm text-muted-slate">
            Select a milestone to inspect details
          </span>
        </div>

        {/* Horizontal Hairline-Linked Milestone Cards */}
        <div className="relative">
          <div
            className="hidden lg:block absolute top-[28px] left-0 right-0 h-px bg-border-architectural"
            aria-hidden="true"
          />
          <ScrollStaggerGroup
            selector=".milestone-card"
            y={52}
            duration={1.55}
            stagger={0.1}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 relative z-10"
          >
            {milestones.map((item) => {
              const isSelected = item.year === activeYear;
              return (
                <button
                  key={item.year}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveYear(item.year)}
                  className={`milestone-card cb-bento-card text-left bg-card-surface rounded-xl p-5 sm:p-6 flex flex-col gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'border-2 border-primary shadow-focus'
                      : 'border border-border-architectural hover:border-primary'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-display text-kpi-lg tabular-nums ${
                        isSelected ? 'text-primary' : 'text-ink-charcoal'
                      }`}
                    >
                      {item.year}
                    </span>
                    <span
                      className={`w-3 h-3 rounded-full shrink-0 ${
                        isSelected ? 'bg-primary' : 'bg-border-architectural'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-headline-sm text-ink-charcoal leading-snug">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-sm text-muted-slate leading-relaxed">
                    {item.summary}
                  </p>
                </button>
              );
            })}
          </ScrollStaggerGroup>
        </div>

        {/* Animated Milestone Detail Strip */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.year}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            className="mt-6 bg-card-surface border border-border-architectural rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6"
          >
            <p className="font-body text-body-md text-ink-charcoal leading-relaxed">
              <strong className="font-semibold text-ink-charcoal">{current.year} Milestone:</strong>{' '}
              {current.detail}
            </p>
            <span className="font-label text-label-sm text-primary tabular-nums shrink-0 break-words">
              {current.code}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
