import { motion } from 'motion/react';
import { MOTION_EASE } from './easings';

export default function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.24, ease: MOTION_EASE }}
    >
      {children}
    </motion.div>
  );
}
