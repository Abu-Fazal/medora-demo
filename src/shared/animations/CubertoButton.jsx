import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const VARIANT_STYLES = {
  accent: {
    base: 'bg-accent-terracotta-strong text-on-accent-terracotta border-transparent',
    ripple: 'bg-forest-pine'
  },
  forest: {
    base: 'bg-forest-pine text-on-forest-pine border-transparent',
    ripple: 'bg-primary'
  },
  primary: {
    base: 'bg-primary text-on-primary border-transparent',
    ripple: 'bg-forest-pine'
  },
  secondary: {
    base: 'bg-card-surface text-ink-charcoal border-border-architectural hover:text-on-forest-pine hover:border-forest-pine',
    ripple: 'bg-forest-pine'
  }
};

/**
 * Global Cuberto-style CTA Button:
 * - Curved dome fill wipe rising from bottom (cubic-bezier(.4, 0, 0, 1))
 * - Dual-text vertical roll (0.78s cubic-bezier(.16, 1, .3, 1))
 * - Subtle magnetic pull on fine desktop pointers
 * - WCAG AA/AAA verified clinical color pairs (zero purple, zero glassmorphism)
 */
export default function CubertoButton({
  children,
  label,
  icon = null,
  trailingIcon = null,
  variant = 'accent',
  strength = 0.22,
  as: Tag = 'button',
  type = 'button',
  className = '',
  ...props
}) {
  const ref = useRef(null);
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.accent;
  const displayText = typeof children === 'string' ? children : label || '';

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      strength <= 0 ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'expo.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'expo.out' });

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [strength]);

  const extraProps = Tag === 'button' ? { type } : {};

  return (
    <Tag
      ref={ref}
      className={`cb-cta-btn inline-flex items-center justify-center gap-2 rounded-lg border font-label font-semibold cursor-pointer select-none ${style.base} ${className}`}
      {...extraProps}
      {...props}
    >
      <span className={`cb-cta-ripple ${style.ripple}`} aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {icon}
        {displayText ? (
          <span className="cb-cta-text-window">
            <span className="cb-cta-text-track">
              <span className="block">{displayText}</span>
              <span className="cb-cta-text-clone" aria-hidden="true">
                {displayText}
              </span>
            </span>
          </span>
        ) : (
          children
        )}
        {trailingIcon}
      </span>
    </Tag>
  );
}
