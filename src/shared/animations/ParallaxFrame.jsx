import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ParallaxFrame({ src, alt, speed = 12, className = '', style = {} }) {
  const boxRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const img = boxRef.current?.querySelector('img');
      if (!img) return;
      gsap.fromTo(
        img,
        { yPercent: -speed, scale: 1.12 },
        {
          yPercent: speed,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: boxRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    },
    { scope: boxRef }
  );

  return (
    <div ref={boxRef} className={`overflow-hidden ${className}`} style={style}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="will-change-transform"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
}
