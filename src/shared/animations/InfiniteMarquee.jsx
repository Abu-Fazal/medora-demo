import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

export default function InfiniteMarquee({ children, speed = 28, className = '' }) {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      tweenRef.current = gsap.to(trackRef.current, {
        xPercent: -50,
        duration: speed,
        ease: 'none',
        repeat: -1
      });
    },
    { scope: trackRef }
  );

  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{ display: 'flex' }}
      onMouseEnter={() => tweenRef.current?.pause()}
      onMouseLeave={() => tweenRef.current?.resume()}
    >
      <div
        ref={trackRef}
        className="will-change-transform"
        style={{ display: 'flex', flexShrink: 0, alignItems: 'center' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{children}</div>
        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
