import { AnimatedCounter, ScrollStaggerGroup } from '../../../shared/animations';

export default function ImpactStatsSection({ branch }) {
  const estYear = branch?.establishedYear || 2011;
  const yearsServing = Math.max(1, 2026 - estYear);

  const stats = [
    {
      label: 'Continuous Service',
      value: yearsServing,
      suffix: '+ Years',
      decimals: 0,
      caption: 'Serving Delhi households & clinics',
      cardCls: 'bg-forest-pine text-on-forest-pine border-forest-pine',
      labelCls: 'text-primary-tint',
      valueCls: 'text-on-forest-pine',
      captionCls: 'text-primary-tint'
    },
    {
      label: 'Live Inventory',
      value: 12480,
      suffix: '+',
      decimals: 0,
      caption: 'Verified medicines & surgical SKUs',
      cardCls: 'bg-primary-tint text-on-primary-tint border-border-architectural',
      labelCls: 'text-primary',
      valueCls: 'text-on-primary-tint',
      captionCls: 'text-muted-slate'
    },
    {
      label: 'Community Reach',
      value: 48000,
      suffix: '+',
      decimals: 0,
      caption: 'Families served across South Delhi',
      cardCls: 'bg-amber-tint text-on-amber-tint border-border-architectural',
      labelCls: 'text-on-amber-tint',
      valueCls: 'text-on-amber-tint',
      captionCls: 'text-ink-charcoal'
    },
    {
      label: 'Quality Benchmark',
      value: 99.4,
      suffix: '%',
      decimals: 1,
      caption: 'Genuine batch audit compliance',
      cardCls: 'bg-terracotta-tint text-on-terracotta-tint border-border-architectural',
      labelCls: 'text-on-terracotta-tint',
      valueCls: 'text-on-terracotta-tint',
      captionCls: 'text-ink-charcoal'
    }
  ];

  return (
    <section
      aria-label="Impact and Heritage"
      className="w-full max-w-[1320px] 2xl:max-w-[1480px] min-[2400px]:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-12 2xl:px-16 pb-12 lg:pb-16 2xl:pb-20"
    >
      <ScrollStaggerGroup
        selector=".impact-card"
        y={56}
        duration={1.6}
        stagger={0.1}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 2xl:gap-6 items-stretch"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`impact-card cb-bento-card border rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-2.5 ${stat.cardCls}`}
          >
            <span className={`font-label text-label-sm ${stat.labelCls}`}>{stat.label}</span>
            <p className={`font-display text-kpi-lg 2xl:text-[32px] tabular-nums ${stat.valueCls}`}>
              <AnimatedCounter
                value={stat.value}
                suffix={stat.suffix}
                decimals={stat.decimals}
              />
            </p>
            <p className={`font-body text-body-sm ${stat.captionCls}`}>{stat.caption}</p>
          </div>
        ))}
      </ScrollStaggerGroup>
    </section>
  );
}
