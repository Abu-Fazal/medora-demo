const VARIANT_CLASSES = {
  accent:
    'bg-accent-terracotta-strong text-on-accent-terracotta border-transparent hover:bg-accent-terracotta-hover',
  primary: 'bg-primary text-on-primary border-transparent hover:bg-primary-hover',
  forest: 'bg-forest-pine text-on-forest-pine border-transparent hover:bg-forest-pine-hover',
  cerulean: 'bg-cerulean-strong text-on-cerulean border-transparent hover:opacity-95',
  secondary:
    'bg-card-surface text-ink-charcoal border-border-architectural hover:bg-stone-surface hover:border-border-strong',
  ghost: 'bg-transparent text-ink-charcoal border-transparent hover:bg-stone-surface',
  danger:
    'bg-terracotta-tint text-on-terracotta-tint border-accent-terracotta hover:bg-accent-terracotta-strong hover:text-on-accent-terracotta'
};

const SIZE_CLASSES = {
  sm: 'h-[34px] px-3 text-[13px]',
  md: 'h-10 px-4 text-label-lg',
  lg: 'h-[46px] px-6 text-label-lg'
};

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
    'inline-flex items-center justify-center gap-2 rounded border font-label font-semibold leading-tight whitespace-nowrap cursor-pointer',
    'transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-px hover:shadow-sm active:translate-y-0 active:scale-[0.97]',
    'disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:active:scale-100',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    iconOnly ? 'w-10 h-10 p-0' : SIZE_CLASSES[size] || SIZE_CLASSES.md,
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
