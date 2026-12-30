import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { MOTION_EASE } from '../animations/easings';
import Button from './Button';
import './ui.css';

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
          className="ui-overlay"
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
            className="ui-modal"
            style={{ maxWidth }}
            data-lenis-prevent
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
          >
            <div className="ui-modal-header">
              <div>
                {title && <h2 className="headline-sm">{title}</h2>}
                {description && (
                  <p className="body-sm" style={{ color: 'var(--color-muted-slate)', marginTop: 2 }}>
                    {description}
                  </p>
                )}
              </div>
              <Button variant="ghost" iconOnly aria-label="Close modal" onClick={onClose}>
                <X size={18} />
              </Button>
            </div>
            <div className="ui-modal-body" data-lenis-prevent>
              {children}
            </div>
            {footer && <div className="ui-modal-footer">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
