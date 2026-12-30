import './ui.css';

export default function Badge({
  children,
  variant = 'primary',
  dot = false,
  tabular = false,
  className = '',
  ...props
}) {
  const classes = [
    'ui-badge',
    `ui-badge-${variant}`,
    tabular ? 'tabular-nums' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...props}>
      {dot && <span className="ui-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
