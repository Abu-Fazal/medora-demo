import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { EASE } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ScrollReveal({
  children,
  y = 22,
  stagger = 0.07,
  delay = 0,
  selector = null,
  className = ''
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const targets = selector ? ref.current?.querySelectorAll(selector) : ref.current;
      if (!targets || (targets.length !== undefined && targets.length === 0)) return;
      gsap.fromTo(
        targets,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          delay,
          stagger: selector ? stagger : 0,
          ease: EASE.power3Out,
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 85%',
            once: true
          }
        }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
