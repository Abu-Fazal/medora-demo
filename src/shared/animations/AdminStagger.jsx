import { motion } from 'motion/react';
import { ADMIN_MOTION, MOTION_EASE } from './easings';

/**
 * Featherweight staggered entry container for Admin Console grids and sections.
 * Uses pure Motion GPU transforms without GSAP ScrollTrigger overhead.
 */
export function AdminStaggerGrid({
  children,
  stagger = ADMIN_MOTION.stagger,
  delay = 0,
  className = '',
  as = 'div',
  ...props
}) {
  const Component = motion[as] || motion.div;

  return (
    <Component
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay
          }
        }
      }}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * Individual item animated inside an AdminStaggerGrid.
 */
export function AdminStaggerItem({
  children,
  y = 10,
  className = '',
  as = 'div',
  ...props
}) {
  const Component = motion[as] || motion.div;

  return (
    <Component
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: ADMIN_MOTION.enterDuration,
            ease: MOTION_EASE
          }
        }
      }}
      {...props}
    >
      {children}
    </Component>
  );
}
