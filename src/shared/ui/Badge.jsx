const VARIANT_CLASSES = {
  primary: 'bg-primary-tint text-on-primary-tint border-transparent',
  terracotta: 'bg-terracotta-tint text-on-terracotta-tint border-transparent',
  amber: 'bg-amber-tint text-on-amber-tint border-transparent',
  cerulean: 'bg-cerulean-tint text-on-cerulean-tint border-transparent',
  stone: 'bg-stone-surface text-ink-charcoal border-border-architectural',
  forest: 'bg-forest-pine text-on-forest-pine border-transparent'
};

const DOT_CLASSES = {
  primary: 'bg-primary',
  terracotta: 'bg-accent-terracotta',
  amber: 'bg-amber-turmeric',
  cerulean: 'bg-cerulean-blue',
  stone: 'bg-muted-slate',
  forest: 'bg-primary-tint'
};

export default function Badge({
  children,
  variant = 'primary',
  dot = false,
  tabular = false,
  className = '',
  ...props
}) {
  const classes = [
    'inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full border font-label text-label-sm whitespace-nowrap',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    tabular ? 'tabular-nums' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...props}>
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_CLASSES[variant] || 'bg-current'}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
