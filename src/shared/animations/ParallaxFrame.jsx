import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ParallaxFrame({
  src,
  fallbackSrc = '/images/home-counter.png',
  alt,
  speed = 12,
  className = '',
  imgClassName = '',
  loading = 'lazy'
}) {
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
    <div ref={boxRef} className={`overflow-hidden ${className}`}>
      <img
        src={src || fallbackSrc}
        alt={alt}
        loading={loading}
        onError={(e) => {
          if (fallbackSrc && e.currentTarget.getAttribute('src') !== fallbackSrc) {
            e.currentTarget.src = fallbackSrc;
          }
        }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}
