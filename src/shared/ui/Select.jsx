export default function Select({
  id,
  label,
  options = [],
  helper,
  error,
  className = '',
  children,
  ...props
}) {
  const classes = [
    'w-full min-h-[40px] py-2 px-3 rounded border bg-card-surface text-ink-charcoal font-sans text-[14px]',
    'transition-colors duration-state-change focus:outline-none focus:border-primary focus:shadow-focus',
    error ? 'border-accent-terracotta' : 'border-border-architectural',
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
      <select id={id} className={classes} {...props}>
        {options.length > 0
          ? options.map((opt) =>
              typeof opt === 'string' ? (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ) : (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              )
            )
          : children}
      </select>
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
