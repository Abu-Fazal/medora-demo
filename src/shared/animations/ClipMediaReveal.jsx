import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CUBERTO } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Global Cuberto-style Media Clip-Path + Scale Entry + Scrubbed Parallax + Counter-Scale Hover.
 * Matches Cuberto PreviewSection clipPath inset reveal (expo.out) and .Card 1.2s hover depth.
 */
export default function ClipMediaReveal({
  src,
  fallbackSrc = '/images/home-counter.png',
  alt,
  immediate = false,
  delay = 0.12,
  parallaxSpeed = 7,
  enableParallax = true,
  loading = 'lazy',
  fetchPriority,
  className = '',
  mediaClassName = '',
  imgClassName = '',
  children,
  ...rest
}) {
  const frameRef = useRef(null);
  const parallaxRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const frame = frameRef.current;
      const mediaWrap = parallaxRef.current;
      if (!frame) return;

      const isAlreadyVisible =
        immediate || frame.getBoundingClientRect().top < window.innerHeight * 0.94;

      const tl = gsap.timeline({
        delay,
        scrollTrigger: isAlreadyVisible
          ? undefined
          : {
              trigger: frame,
              start: 'top 90%',
              once: true,
              invalidateOnRefresh: true
            }
      });

      tl.fromTo(
        frame,
        {
          clipPath: 'inset(6% 8% round 1.25rem)',
          scale: 0.93,
          opacity: 0
        },
        {
          clipPath: 'inset(0% 0% round 0.75rem)',
          scale: 1,
          opacity: 1,
          duration: CUBERTO.mediaClipDuration,
          ease: CUBERTO.easeExpo,
          clearProps: 'clipPath,transform,opacity'
        },
        0
      );

      if (mediaWrap) {
        tl.fromTo(
          mediaWrap,
          { scale: 1.14 },
          {
            scale: enableParallax ? 1.06 : 1,
            duration: CUBERTO.mediaClipDuration,
            ease: CUBERTO.easeExpo
          },
          0
        );
      }

      if (enableParallax && mediaWrap) {
        gsap.fromTo(
          mediaWrap,
          { yPercent: -parallaxSpeed },
          {
            yPercent: parallaxSpeed,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }
    },
    { scope: frameRef, dependencies: [immediate, delay, enableParallax, parallaxSpeed] }
  );

  return (
    <div
      ref={frameRef}
      className={`cb-media-card relative will-change-transform ${className}`}
      {...rest}
    >
      <div className={`w-full overflow-hidden ${mediaClassName || 'h-full'}`}>
        <div ref={parallaxRef} className="w-full h-full will-change-transform">
          <img
            src={src || fallbackSrc}
            alt={alt}
            loading={loading}
            decoding="async"
            fetchPriority={fetchPriority}
            onError={(e) => {
              if (fallbackSrc && e.currentTarget.getAttribute('src') !== fallbackSrc) {
                e.currentTarget.src = fallbackSrc;
              }
            }}
            className={`cb-media-img w-full h-full object-cover ${imgClassName}`}
          />
        </div>
      </div>
      {children}
    </div>
  );
}
