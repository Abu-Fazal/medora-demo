import { motion } from 'motion/react';
import { MOTION_EASE } from './easings';

export default function TextMaskReveal({
  children,
  delay = 0,
  immediate = false,
  className = ''
}) {
  if (immediate) {
    return (
      <motion.div
        className={`w-full overflow-visible ${className}`}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay, ease: MOTION_EASE }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`w-full overflow-visible ${className}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.65, delay, ease: MOTION_EASE }}
    >
      {children}
    </motion.div>
  );
}
