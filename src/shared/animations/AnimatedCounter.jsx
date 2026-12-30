import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DURATION, EASE } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function formatCounterValue(val, decimals = 0) {
  const num = Number(val) || 0;
  if (decimals > 0) {
    return num.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }
  return Math.round(num).toLocaleString('en-IN');
}

export default function AnimatedCounter({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  duration = DURATION.counter,
  className = ''
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const targetVal = Number(value) || 0;
      const el = ref.current;
      if (!el) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = `${prefix}${formatCounterValue(targetVal, decimals)}${suffix}`;
        return;
      }

      const rect = el.getBoundingClientRect();
      const alreadyVisible = rect.top < window.innerHeight * 0.96;
      const obj = { n: 0 };

      const tweenConfig = {
        n: targetVal,
        duration,
        ease: EASE.expoOut,
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = `${prefix}${formatCounterValue(obj.n, decimals)}${suffix}`;
          }
        }
      };

      if (!alreadyVisible) {
        tweenConfig.scrollTrigger = {
          trigger: el,
          start: 'top 95%',
          once: true
        };
      }

      gsap.to(obj, tweenConfig);
    },
    { scope: ref, dependencies: [value, decimals] }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatCounterValue(value, decimals)}
      {suffix}
    </span>
  );
}
