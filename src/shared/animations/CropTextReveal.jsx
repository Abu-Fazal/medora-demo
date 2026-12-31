import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CUBERTO } from './easings';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Global Cuberto-style Crop-Cut Word Mask Reveal for headings & paragraphs.
 * Splits text into accessible per-word overflow:clip masks (-0.18em vertical buffer prevents descender cut)
 * and animates yPercent: 120 -> 0 with GSAP expo.out.
 */
export default function CropTextReveal({
  text = '',
  as: Tag = 'h2',
  variant = 'heading',
  immediate = false,
  delay = 0,
  duration = null,
  stagger = null,
  accentPhrase = '',
  accentClassName = 'text-primary',
  className = ''
}) {
  const rootRef = useRef(null);

  const tokens = useMemo(() => {
    const clean = String(text || '').trim();
    if (!clean) return [];
    const accentLower = String(accentPhrase || '').trim().toLowerCase();
    const accentWords = accentLower ? accentLower.split(/\s+/) : [];

    const rawWords = clean.split(/\s+/);
    let accentStartIdx = -1;

    if (accentWords.length > 0) {
      for (let i = 0; i <= rawWords.length - accentWords.length; i++) {
        let match = true;
        for (let j = 0; j < accentWords.length; j++) {
          const wClean = rawWords[i + j].toLowerCase().replace(/[.,!?;:]+$/g, '');
          const aClean = accentWords[j].replace(/[.,!?;:]+$/g, '');
          if (wClean !== aClean) {
            match = false;
            break;
          }
        }
        if (match) {
          accentStartIdx = i;
          break;
        }
      }
    }

    return rawWords.map((word, idx) => ({
      id: `${idx}-${word}`,
      word,
      isAccent:
        accentStartIdx >= 0 &&
        idx >= accentStartIdx &&
        idx < accentStartIdx + accentWords.length
    }));
  }, [text, accentPhrase]);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const root = rootRef.current;
      if (!root) return;
      const inners = root.querySelectorAll('.cb-word-inner');
      if (!inners || inners.length === 0) return;

      const resolvedDuration =
        duration ?? (variant === 'paragraph' ? 1.45 : CUBERTO.textDuration);
      const resolvedStagger =
        stagger ??
        (variant === 'paragraph'
          ? { amount: CUBERTO.textParagraphStaggerAmount }
          : CUBERTO.textHeadingStagger);

      const tweenVars = {
        yPercent: 0,
        duration: resolvedDuration,
        delay,
        stagger: resolvedStagger,
        ease: CUBERTO.easeExpo,
        clearProps: 'willChange'
      };

      if (!immediate) {
        const rect = root.getBoundingClientRect();
        const alreadyInView = rect.top < window.innerHeight * 0.94;
        if (!alreadyInView) {
          tweenVars.scrollTrigger = {
            trigger: root,
            start: 'top 92%',
            once: true,
            invalidateOnRefresh: true
          };
        }
      }

      gsap.fromTo(inners, { yPercent: 120 }, tweenVars);
    },
    { scope: rootRef, dependencies: [text, immediate, delay, variant] }
  );

  return (
    <Tag ref={rootRef} className={className} aria-label={text}>
      {tokens.map((tok, idx) => (
        <span key={tok.id} aria-hidden="true">
          <span className="cb-word-mask">
            <span className={`cb-word-inner ${tok.isAccent ? accentClassName : ''}`}>
              {tok.word}
            </span>
          </span>
          {idx < tokens.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}
