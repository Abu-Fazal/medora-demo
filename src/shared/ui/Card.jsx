import './ui.css';

export default function Card({
  children,
  as: Component = 'div',
  compact = false,
  surface = 'card',
  accentBorder = null,
  className = '',
  ...props
}) {
  const classes = [
    'ui-card',
    compact ? 'ui-card-compact' : '',
    surface === 'stone' ? 'ui-card-stone' : '',
    accentBorder ? `ui-card-accent-${accentBorder}` : '',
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
