import { motion } from 'motion/react';
import { MOTION_SPRING } from '../animations/easings';
import './ui.css';

export default function Tabs({
  tabs = [],
  activeKey,
  onChange,
  layoutId = 'active-tab-bar',
  ariaLabel = 'Section tabs',
  className = ''
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={`ui-tabs ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className="ui-tab-btn"
            onClick={() => onChange?.(tab.key)}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className="ui-badge ui-badge-stone tabular-nums"
                style={{ padding: '1px 7px', fontSize: 11 }}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="ui-tab-indicator"
                transition={MOTION_SPRING}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
