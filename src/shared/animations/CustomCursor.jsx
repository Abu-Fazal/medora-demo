import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const visibleRef = useRef(false);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }
    const dot = dotRef.current;
    if (!dot) return undefined;

    const xTo = gsap.quickTo(dot, 'x', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(dot, 'y', { duration: 0.28, ease: 'power3.out' });

    const onMove = (e) => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target?.closest?.('[data-cursor]');
      if (target) {
        setLabel(target.getAttribute('data-cursor') || '');
        setActive(true);
      } else {
        setLabel('');
        setActive(false);
      }
    };

    const onLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      data-active={active}
      className={`medora-cursor fixed top-0 left-0 z-[9999] pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full font-sans text-[11px] font-semibold tracking-[0.06em] text-on-forest-pine flex items-center justify-center transition-[width,height,padding,background-color,opacity] duration-200 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${
        active
          ? 'w-auto h-8 px-3 bg-forest-pine'
          : 'w-2.5 h-2.5 px-0 bg-accent-terracotta'
      }`}
    >
      {label}
    </div>
  );
}
