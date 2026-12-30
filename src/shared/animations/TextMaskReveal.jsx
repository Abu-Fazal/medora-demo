import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DURATION, EASE } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function TextMaskReveal({ children, delay = 0, immediate = false, className = '' }) {
  const wrapRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const inner = wrapRef.current?.querySelector('.mask-inner');
      if (!inner) return;
      const config = {
        yPercent: 0,
        opacity: 1,
        duration: DURATION.hero,
        delay,
        ease: EASE.expoOut
      };
      if (!immediate) {
        config.scrollTrigger = {
          trigger: wrapRef.current,
          start: 'top 88%',
          once: true
        };
      }
      gsap.fromTo(inner, { yPercent: 105, opacity: 0 }, config);
    },
    { scope: wrapRef }
  );

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`}>
      <div className="mask-inner will-change-transform">{children}</div>
    </div>
  );
}
