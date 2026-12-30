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
      className="medora-cursor"
      data-active={active}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 9999,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transform: 'translate(-50%, -50%)',
        width: active ? 'auto' : '10px',
        height: active ? '32px' : '10px',
        paddingInline: active ? '12px' : '0px',
        borderRadius: '9999px',
        background: active ? '#0B2E26' : '#E04F33',
        color: '#FFFFFF',
        fontFamily: 'var(--font-sans)',
        fontSize: '11px',
        fontWeight: 600,
        letterSpacing: '0.06em',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'width 0.22s ease, height 0.22s ease, padding 0.22s ease, background 0.2s ease, opacity 0.2s ease'
      }}
    >
      {label}
    </div>
  );
}
