/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'page-canvas': '#FAF9F6',
        'card-surface': '#FFFFFF',
        'stone-surface': '#F1EFEA',
        'border-architectural': '#E4E2DC',
        'border-strong': '#D0CDC4',

        'forest-pine': '#0B2E26',
        'forest-pine-hover': '#124237',
        'on-forest-pine': '#FFFFFF',

        primary: '#0F766E',
        'primary-hover': '#0B5D57',
        'on-primary': '#FFFFFF',
        'primary-tint': '#E6F4F1',
        'on-primary-tint': '#0B2E26',

        'accent-terracotta': '#E04F33',
        'accent-terracotta-strong': '#C93D22',
        'accent-terracotta-hover': '#B1331B',
        'on-accent-terracotta': '#FFFFFF',
        'terracotta-tint': '#FDECE8',
        'on-terracotta-tint': '#111817',

        'amber-turmeric': '#D97706',
        'on-amber-turmeric': '#111817',
        'amber-tint': '#FEF3C7',
        'on-amber-tint': '#111817',

        'cerulean-blue': '#0284C7',
        'cerulean-strong': '#0369A1',
        'on-cerulean': '#FFFFFF',
        'cerulean-tint': '#E0F2FE',
        'on-cerulean-tint': '#111817',

        'ink-charcoal': '#111817',
        'muted-slate': '#52605C',
        disabled: '#8A9692'
      },
      fontFamily: {
        display: ['"Poppins"', 'system-ui', '-apple-system', 'sans-serif'],
        headline: ['"Poppins"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Geist"', 'system-ui', '-apple-system', 'sans-serif'],
        body: ['"Geist"', 'system-ui', '-apple-system', 'sans-serif'],
        label: ['"Geist"', 'system-ui', '-apple-system', 'sans-serif']
      },
      fontSize: {
        'display-xl': ['52px', { lineHeight: '1.12', letterSpacing: '-0.025em', fontWeight: '800' }],
        'display-xl-mobile': ['32px', { lineHeight: '1.16', letterSpacing: '-0.025em', fontWeight: '800' }],
        'headline-lg': ['36px', { lineHeight: '1.18', letterSpacing: '-0.025em', fontWeight: '700' }],
        'headline-lg-mobile': ['28px', { lineHeight: '1.22', letterSpacing: '-0.025em', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '1.25', letterSpacing: '-0.025em', fontWeight: '700' }],
        'headline-sm': ['18px', { lineHeight: '1.33', letterSpacing: '-0.02em', fontWeight: '600' }],
        'kpi-lg': ['28px', { lineHeight: '1.2', letterSpacing: '-0.025em', fontWeight: '700' }],
        'body-lg': ['17px', { lineHeight: '1.55', letterSpacing: '0em', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '1.45', letterSpacing: '0em', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '1.4', letterSpacing: '0em', fontWeight: '600' }],
        'label-md': ['13px', { lineHeight: '1.38', letterSpacing: '0em', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '1.33', letterSpacing: '0.01em', fontWeight: '500' }]
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section-sm': '48px',
        'section-lg': '64px',
        'page-x': '48px',
        sidebar: '248px',
        topbar: '64px',
        navbar: '68px'
      },
      maxWidth: {
        medora: '1320px'
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '10px',
        lg: '12px',
        xl: '14px',
        full: '9999px'
      },
      boxShadow: {
        focus: '0 0 0 3px rgba(15, 118, 110, 0.22)',
        popover: '0 8px 24px rgba(11, 46, 38, 0.08)'
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '200ms'
      }
    }
  },
  plugins: []
};
