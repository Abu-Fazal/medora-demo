import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { MOTION_EASE } from '../animations/easings';
import Button from './Button';

export default function Modal({
  open = false,
  onClose,
  title,
  description,
  children,
  footer = null,
  maxWidth = 560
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
          className="fixed inset-0 z-[100] bg-forest-pine/55 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Dialog'}
            className="w-full max-h-[90vh] bg-card-surface border border-border-architectural rounded-lg shadow-popover flex flex-col overflow-hidden"
            style={{ maxWidth }}
            data-lenis-prevent
            initial={{ opacity: 0, y: 14, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border-architectural bg-page-canvas">
              <div>
                {title && <h2 className="font-display text-headline-sm text-ink-charcoal">{title}</h2>}
                {description && (
                  <p className="font-body text-body-sm text-muted-slate mt-0.5">{description}</p>
                )}
              </div>
              <Button variant="ghost" iconOnly aria-label="Close modal" onClick={onClose}>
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
