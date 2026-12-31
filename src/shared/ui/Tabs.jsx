import { motion } from 'motion/react';
import { MOTION_SPRING } from '../animations/easings';

export default function Tabs({
  tabs = [],
  activeKey,
  onChange,
  layoutId = 'active-tab-bar',
  ariaLabel = 'Section tabs',
  className = ''
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex items-center gap-6 border-b border-border-architectural overflow-x-auto ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(tab.key)}
            className={`relative inline-flex items-center gap-1.5 pt-2.5 pb-3 px-0.5 bg-transparent border-0 cursor-pointer font-label text-label-lg whitespace-nowrap transition-colors duration-150 active:scale-[0.98] ${
              isActive ? 'text-ink-charcoal' : 'text-muted-slate hover:text-ink-charcoal'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-medium tabular-nums transition-colors duration-150 ${
                  isActive
                    ? 'bg-primary-tint text-on-primary-tint border-primary/25'
                    : 'bg-stone-surface text-muted-slate border-border-architectural'
                }`}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute left-0 right-0 -bottom-px h-0.5 bg-primary"
                transition={MOTION_SPRING}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
