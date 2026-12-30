import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DURATION, EASE } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function AnimatedCounter({
  value,
  suffix = '',
  prefix = '',
  duration = DURATION.counter,
  className = ''
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const targetVal = Number(value) || 0;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (ref.current) {
          ref.current.textContent = `${prefix}${Math.round(targetVal).toLocaleString('en-IN')}${suffix}`;
        }
        return;
      }

      const obj = { n: 0 };
      gsap.to(obj, {
        n: targetVal,
        duration,
        ease: EASE.expoOut,
        scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true },
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = `${prefix}${Math.round(obj.n).toLocaleString('en-IN')}${suffix}`;
          }
        }
      });
    },
    { scope: ref, dependencies: [value] }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {Math.round(Number(value) || 0).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
