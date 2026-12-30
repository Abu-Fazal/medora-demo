import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { MOTION_DRAWER_SPRING } from '../animations/easings';
import Button from './Button';
import './ui.css';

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
          className="ui-drawer-overlay"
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
            className="ui-drawer"
            style={{ maxWidth: width }}
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={MOTION_DRAWER_SPRING}
          >
            <div className="ui-drawer-header">
              <div>
                {subtitle && (
                  <span className="label-sm" style={{ color: 'var(--color-primary)', display: 'block' }}>
                    {subtitle}
                  </span>
                )}
                {title && <h2 className="headline-sm">{title}</h2>}
              </div>
              <Button variant="ghost" iconOnly aria-label="Close drawer" onClick={onClose}>
                <X size={18} />
              </Button>
            </div>
            <div className="ui-drawer-body" data-lenis-prevent>
              {children}
            </div>
            {footer && <div className="ui-drawer-footer">{footer}</div>}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
