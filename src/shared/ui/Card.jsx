const ACCENT_BORDER_CLASSES = {
  primary: 'border-l-4 border-l-primary',
  amber: 'border-l-4 border-l-amber-turmeric',
  terracotta: 'border-l-4 border-l-accent-terracotta',
  cerulean: 'border-l-4 border-l-cerulean-blue'
};

export default function Card({
  children,
  as: Component = 'div',
  compact = false,
  surface = 'card',
  accentBorder = null,
  interactive = false,
  className = '',
  ...props
}) {
  const classes = [
    'border border-border-architectural rounded-lg transition-[border-color,box-shadow] duration-200',
    surface === 'stone' ? 'bg-stone-surface' : 'bg-card-surface',
    compact ? 'p-4' : 'p-4 md:p-6',
    accentBorder ? ACCENT_BORDER_CLASSES[accentBorder] || '' : '',
    interactive ? 'adm-card' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}
