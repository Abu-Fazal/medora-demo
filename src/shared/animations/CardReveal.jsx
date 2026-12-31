import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CUBERTO } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Global Cuberto-style Card & Block Slide-Up Reveal (y: 56 -> 0, expo.out, concurrent opacity fade).
 * Supports single container reveal OR batched child selector stagger.
 */
export default function CardReveal({
  children,
  immediate = false,
  delay = 0,
  y = CUBERTO.cardRevealY,
  duration = CUBERTO.cardRevealDuration,
  stagger = CUBERTO.cardStagger,
  selector = null,
  className = ''
}) {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const root = rootRef.current;
      if (!root) return;
      const targets = selector ? root.querySelectorAll(selector) : root;
      if (!targets || (targets.length !== undefined && targets.length === 0)) return;

      const isAlreadyVisible =
        immediate || root.getBoundingClientRect().top < window.innerHeight * 0.94;

      const scrollTrigger = isAlreadyVisible
        ? undefined
        : {
            trigger: root,
            start: 'top 92%',
            once: true,
            invalidateOnRefresh: true
          };

      gsap.fromTo(
        targets,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration,
          delay,
          stagger: selector ? stagger : 0,
          ease: CUBERTO.easeExpo,
          clearProps: 'transform,opacity',
          scrollTrigger
        }
      );
    },
    { scope: rootRef, dependencies: [immediate, delay, y, duration, stagger, selector] }
  );

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
