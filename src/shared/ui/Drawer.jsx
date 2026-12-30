import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { MOTION_DRAWER_SPRING } from '../animations/easings';
import Button from './Button';

export default function Drawer({
  open = false,
  onClose,
  title,
  subtitle,
  children,
  footer = null,
  width = 480
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] bg-forest-pine/45 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Panel'}
            className="w-full h-screen bg-card-surface border-l border-border-architectural shadow-popover flex flex-col"
            style={{ maxWidth: width }}
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={MOTION_DRAWER_SPRING}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border-architectural bg-page-canvas">
              <div>
                {subtitle && (
                  <span className="block font-label text-label-sm text-primary">{subtitle}</span>
                )}
                {title && <h2 className="font-display text-headline-sm text-ink-charcoal">{title}</h2>}
              </div>
              <Button variant="ghost" iconOnly aria-label="Close drawer" onClick={onClose}>
                <X size={18} />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto flex-1" data-lenis-prevent>
              {children}
            </div>
            {footer && (
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border-architectural bg-page-canvas">
                {footer}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
