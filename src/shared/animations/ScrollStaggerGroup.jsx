import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CUBERTO } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Global Cuberto-style Scroll Batch Stagger Orchestrator.
 * Ready to apply across grids, cards, feature rows, or media galleries on demand.
 */
export default function ScrollStaggerGroup({
  children,
  selector = '[data-cb-item]',
  mode = 'slide', // 'slide' | 'scale'
  y = CUBERTO.cardRevealY,
  duration = CUBERTO.cardRevealDuration,
  stagger = CUBERTO.cardStagger,
  className = ''
}) {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const root = rootRef.current;
      if (!root) return;
      const items = root.querySelectorAll(selector);
      if (!items || items.length === 0) return;

      const fromVars =
        mode === 'scale' ? { scale: 0.88, opacity: 0 } : { y, opacity: 0 };
      const toVars =
        mode === 'scale'
          ? {
              scale: 1,
              opacity: 1,
              duration,
              stagger,
              ease: CUBERTO.easeExpo,
              clearProps: 'transform,opacity'
            }
          : {
              y: 0,
              opacity: 1,
              duration,
              stagger,
              ease: CUBERTO.easeExpo,
              clearProps: 'transform,opacity'
            };

      gsap.set(items, fromVars);
      ScrollTrigger.batch(items, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, toVars)
      });
    },
    { scope: rootRef, dependencies: [selector, mode, y, duration, stagger] }
  );

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
