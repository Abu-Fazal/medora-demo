export default function Input({
  id,
  label,
  helper,
  error,
  icon = null,
  tabular = false,
  multiline = false,
  rows = 3,
  className = '',
  ...props
}) {
  const baseClasses = [
    'w-full rounded border bg-card-surface text-ink-charcoal font-sans text-[14px] placeholder:text-muted-slate',
    'transition-colors duration-state-change focus:outline-none focus:border-primary focus:shadow-focus',
    error ? 'border-accent-terracotta' : 'border-border-architectural',
    multiline ? 'min-h-[92px] py-2 px-3 resize-y' : 'min-h-[40px] py-2 px-3',
    icon && !multiline ? 'pl-[38px]' : '',
    tabular ? 'tabular-nums' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="font-label text-label-md text-ink-charcoal">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && !multiline && (
          <span
            className="absolute left-3 text-muted-slate pointer-events-none inline-flex"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {multiline ? (
          <textarea id={id} rows={rows} className={baseClasses} {...props} />
        ) : (
          <input id={id} className={baseClasses} {...props} />
        )}
      </div>
      {error ? (
        <span className="text-label-sm text-accent-terracotta-strong font-medium" role="alert">
          {error}
        </span>
      ) : helper ? (
        <span className="text-label-sm text-muted-slate">{helper}</span>
      ) : null}
    </div>
  );
}
