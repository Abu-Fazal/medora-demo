export const EASE = {
  expoOut: 'expo.out',
  power3Out: 'power3.out',
  power2InOut: 'power2.inOut',
  magnetic: 'elastic.out(1, 0.45)'
};

export const DURATION = {
  fast: 0.25,
  base: 0.55,
  hero: 0.85,
  counter: 1.15
};

/**
 * Cuberto-calibrated global motion tokens (measured from live cuberto.com)
 * Used across CropTextReveal, ClipMediaReveal, CardReveal, CubertoButton, and ScrollStaggerGroup.
 */
export const CUBERTO = {
  easeExpo: 'expo.out',
  easeExpoCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
  easeExpoMotion: [0.16, 1, 0.3, 1],
  easeWipeCss: 'cubic-bezier(0.4, 0, 0, 1)',
  easeCardCss: 'cubic-bezier(0.25, 1, 0.5, 1)',
  easeLinkCss: 'cubic-bezier(0.19, 1, 0.22, 1)',
  easeSpringCss: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  textDuration: 1.55,
  textHeadingStagger: 0.085,
  textParagraphStaggerAmount: 0.48,
  mediaClipDuration: 2.1,
  mediaFadeDuration: 0.95,
  cardRevealDuration: 1.65,
  cardRevealY: 56,
  cardStagger: 0.11
};

export const MOTION_SPRING = {
  type: 'spring',
  stiffness: 320,
  damping: 30,
  mass: 0.8
};

export const MOTION_DRAWER_SPRING = {
  type: 'spring',
  stiffness: 320,
  damping: 32
};

export const MOTION_EASE = [0.16, 1, 0.3, 1];

/**
 * Lightweight, snappy motion tokens for the Medora Admin Console.
 */
export const ADMIN_MOTION = {
  pageDuration: 0.24,
  enterDuration: 0.28,
  stagger: 0.045,
  springSnappy: { type: 'spring', stiffness: 480, damping: 32, mass: 0.7 },
  springPill: { type: 'spring', stiffness: 420, damping: 34 },
  springToggle: { type: 'spring', stiffness: 540, damping: 34 }
};
