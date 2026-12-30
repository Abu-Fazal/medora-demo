import './ui.css';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  as: Component = 'button',
  type = 'button',
  className = '',
  ...props
}) {
  const classes = [
    'ui-btn',
    `ui-btn-${variant}`,
    iconOnly ? 'ui-btn-icon' : `ui-btn-${size}`,
    className
  ]
    .filter(Boolean)
    .join(' ');

  const extraProps = Component === 'button' ? { type } : {};

  return (
    <Component className={classes} {...extraProps} {...props}>
      {children}
    </Component>
  );
}
