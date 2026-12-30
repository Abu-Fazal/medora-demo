import { motion } from 'motion/react';
import { MOTION_EASE } from './easings';

export default function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: MOTION_EASE }}
    >
      {children}
    </motion.div>
  );
}
