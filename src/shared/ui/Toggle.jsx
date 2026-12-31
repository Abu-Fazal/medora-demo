import { motion } from 'motion/react';
import { ADMIN_MOTION } from '../animations/easings';

export default function Toggle({
  checked = false,
  onChange,
  label,
  ariaLabel,
  disabled = false,
  className = ''
}) {
  const isChecked = Boolean(checked);

  return (
    <label className={`inline-flex items-center gap-2 cursor-pointer ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-label={ariaLabel || label || 'Toggle switch'}
        disabled={disabled}
        onClick={() => !disabled && onChange?.(!isChecked)}
        className={`w-10 h-[22px] rounded-full border p-0.5 inline-flex items-center transition-colors duration-150 active:scale-95 cursor-pointer disabled:opacity-50 ${
          isChecked
            ? 'bg-primary border-primary justify-end'
            : 'bg-stone-surface border-border-architectural justify-start'
        }`}
      >
        <motion.span
          layout
          transition={ADMIN_MOTION.springToggle}
          className={`w-4 h-4 rounded-full block transition-colors ${
            isChecked ? 'bg-card-surface' : 'bg-muted-slate'
          }`}
        />
      </button>
      {label && <span className="font-label text-label-sm text-ink-charcoal">{label}</span>}
    </label>
  );
}
