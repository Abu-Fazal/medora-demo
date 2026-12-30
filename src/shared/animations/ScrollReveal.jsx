import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { EASE } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ScrollReveal({
  children,
  y = 20,
  stagger = 0.07,
  delay = 0,
  selector = null,
  className = ''
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const root = ref.current;
      if (!root) return;
      const targets = selector ? root.querySelectorAll(selector) : root;
      if (!targets || (targets.length !== undefined && targets.length === 0)) return;

      const rect = root.getBoundingClientRect();
      const alreadyVisible = rect.top < window.innerHeight * 0.96;

      const toConfig = {
        y: 0,
        opacity: 1,
        duration: 0.6,
        delay,
        stagger: selector ? stagger : 0,
        ease: EASE.power3Out,
        clearProps: 'transform,opacity'
      };

      if (!alreadyVisible) {
        toConfig.scrollTrigger = {
          trigger: root,
          start: 'top 96%',
          once: true,
          invalidateOnRefresh: true
        };
      }

      gsap.fromTo(targets, { y, opacity: 0 }, toConfig);

      const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(rafId);
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
