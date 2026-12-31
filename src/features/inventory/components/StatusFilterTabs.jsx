import { AdminStaggerGrid, AdminStaggerItem } from '../../../shared/animations';

const FILTER_CARDS = [
  {
    key: 'ALL',
    label: 'All Batches',
    countKey: 'total',
    surfaceClass: 'bg-card-surface',
    labelClass: 'text-muted-slate',
    valueClass: 'text-ink-charcoal',
    inactiveBorder: 'border-border-architectural hover:border-primary'
  },
  {
    key: 'IN_STOCK',
    label: 'In-Stock',
    countKey: 'inStock',
    surfaceClass: 'bg-card-surface',
    labelClass: 'text-primary font-semibold',
    valueClass: 'text-ink-charcoal',
    inactiveBorder: 'border-border-architectural hover:border-primary'
  },
  {
    key: 'LOW_STOCK',
    label: 'Low Stock',
    countKey: 'lowStock',
    surfaceClass: 'bg-amber-tint',
    labelClass: 'text-on-amber-tint font-semibold',
    valueClass: 'text-on-amber-tint',
    inactiveBorder: 'border-amber-turmeric/40 hover:border-amber-turmeric'
  },
  {
    key: 'EXPIRING_30',
    label: 'Expiring ≤ 30 Days',
    countKey: 'expiring30',
    surfaceClass: 'bg-terracotta-tint',
    labelClass: 'text-on-terracotta-tint font-semibold',
    valueClass: 'text-on-terracotta-tint',
    inactiveBorder: 'border-accent-terracotta/40 hover:border-accent-terracotta'
  },
  {
    key: 'OUT_OF_STOCK',
    label: 'Out-of-Stock',
    countKey: 'outOfStock',
    surfaceClass: 'bg-stone-surface',
    labelClass: 'text-muted-slate font-semibold',
    valueClass: 'text-ink-charcoal',
    inactiveBorder: 'border-border-architectural hover:border-ink-charcoal'
  }
];

export default function StatusFilterTabs({ counts, activeTab, onSelectTab }) {
  return (
    <AdminStaggerGrid
      as="section"
      stagger={0.04}
      aria-label="Batch Status Filter Tabs"
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
    >
      {FILTER_CARDS.map((card) => {
        const isActive = activeTab === card.key;
        return (
          <AdminStaggerItem key={card.key} className="flex">
            <button
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectTab(card.key)}
              className={`adm-card adm-card-interactive adm-press w-full text-left rounded-lg p-4 flex flex-col gap-1 cursor-pointer ${
                card.surfaceClass
              } ${isActive ? 'border-2 border-primary shadow-sm' : `border ${card.inactiveBorder}`}`}
            >
              <span className={`font-label text-label-sm ${card.labelClass}`}>{card.label}</span>
              <span className={`font-display text-headline-md tabular-nums ${card.valueClass}`}>
                {counts?.[card.countKey] ?? 0}
              </span>
            </button>
          </AdminStaggerItem>
        );
      })}
    </AdminStaggerGrid>
  );
}
