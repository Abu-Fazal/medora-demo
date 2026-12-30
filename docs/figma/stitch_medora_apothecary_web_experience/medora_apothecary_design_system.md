---
name: "Medora Apothecary & Retail Pharmacy"
description: "Swiss-editorial clinical pharmacy design system blending crisp 1px architectural borders with warm modern apothecary vibrancy."
---

## Overview

Medora Apothecary & Retail Pharmacy combines Swiss-editorial clinical precision with the warmth and trustworthiness of a licensed Indian neighborhood pharmacy. The interface is built for patients, caregivers, and physicians seeking verified medicines, transparent stock availability, and direct pharmacist access without visual clutter.

- **Design Style:** Swiss-editorial clinical layout with crisp flat surfaces, asymmetric bento grids, 1px architectural borders, and tactile color-coded status tags.
- **Strict Negative Constraints (Do's and Don'ts):**
  - **DO NOT** use purple, violet, or indigo gradients.
  - **DO NOT** use neon glows, blurry floating 3D blobs, or glassmorphism (`backdrop-blur`).
  - **DO NOT** use generic centered SaaS hero layouts with two bland pills or identical 3-column icon-in-circle grids.
  - **DO NOT** use `Lorem ipsum` or placeholder copy; all medicines, salts, licence numbers, and prices must be authentic Indian pharmacy data.
  - **DO** use only **Poppins** (headings, hero title, logo wordmark, KPI numbers) and **Geist** (body copy, nav items, buttons, badges, prices, licence numbers).

## Colors

The palette anchors on Warm Porcelain (`#FAF9F6`) as the page canvas, Pure White (`#FFFFFF`) for elevated card surfaces framed by 1px architectural borders (`#E4E2DC`), and Deep Forest Pine (`#0B2E26`) for high-authority trust strips and footers. Clinical Emerald (`#0F766E`) signals verified status and in-stock availability, Signal Terracotta (`#E04F33`) drives primary actions and Rx tags, Warm Turmeric Amber (`#D97706`) highlights low-stock alerts and OTC categories, and Cerulean Blue (`#0284C7`) marks clinical composition and location details.

```yaml
colors:
  page-canvas: "#FAF9F6"
  card-surface: "#FFFFFF"
  stone-surface: "#F1EFEA"
  border-architectural: "#E4E2DC"
  forest-pine: "#0B2E26"
  on-forest-pine: "#FFFFFF"
  primary: "#0F766E"
  on-primary: "#FFFFFF"
  primary-tint: "#E6F4F1"
  on-primary-tint: "#0B2E26"
  accent-terracotta: "#E04F33"
  on-accent-terracotta: "#111817"
  terracotta-tint: "#FDECE8"
  on-terracotta-tint: "#111817"
  amber-turmeric: "#D97706"
  on-amber-turmeric: "#111817"
  amber-tint: "#FEF3C7"
  on-amber-tint: "#111817"
  cerulean-blue: "#0284C7"
  on-cerulean-blue: "#131313"
  cerulean-tint: "#E0F2FE"
  on-cerulean-tint: "#111817"
  ink-charcoal: "#111817"
  muted-slate: "#52605C"
```

## Typography

Two fonts govern the entire interface: **Poppins** (weights 500, 600, 700, 800, tight `-0.025em` tracking) for display headlines, section titles, logo wordmark, and KPI numbers; and **Geist** (weights 400, 500, 600, `tabular-nums` for prices, licence IDs, and stock counts) for all body copy, navigation, buttons, and status badges.

```yaml
typography:
  display-xl:
    fontFamily: "Poppins"
    fontSize: 52px
    fontWeight: 800
    lineHeight: 58px
    letterSpacing: -0.025em
  display-xl-mobile:
    fontFamily: "Poppins"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: "Poppins"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.025em
  headline-lg-mobile:
    fontFamily: "Poppins"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.025em
  headline-md:
    fontFamily: "Poppins"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.025em
  headline-sm:
    fontFamily: "Poppins"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.025em
  kpi-lg:
    fontFamily: "Poppins"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.025em
  body-lg:
    fontFamily: "Geist"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0em
  body-md:
    fontFamily: "Geist"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0em
  label-lg:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0em
  label-md:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0em
  label-sm:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.01em
```

## Layout & Spacing

Desktop-first 1440px canvas with a centered 1280px–1320px content container (`max-w-[1320px]`), 24px–48px horizontal page padding, and asymmetric bento grids (`60/40` hero split, varied bento category spans). All spacing follows a 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 64px
  page-x: 48px
```

## Elevation & Depth

Crisp flat architectural surfaces with **zero heavy drop shadows** and **zero glassmorphism**. Visual hierarchy is established through surface contrast (`#FAF9F6` canvas vs. `#FFFFFF` cards vs. `#F1EFEA` stone headers vs. `#0B2E26` deep forest pine bands) and sharp `1px solid #E4E2DC` borders.

## Shapes

Subtle, disciplined architectural radii: `10px` to `12px` for cards and bento tiles, `8px` for buttons and inputs, and `9999px` for status pills and eyebrow tags.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 14px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, tactile, and restrained. Interactive controls transition color, border, and subtle `translateY(-1px)` or arrow shifts in `150ms`. No looping animations or decorative bounces.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Clinical, reassuring, and plain-spoken. Copy avoids SaaS buzzwords and instead leads with verifiable facts: Drug Licence numbers, batch tracking, cold-chain temperatures, salt compositions, and real pharmacist credentials. Action buttons use clear verbs ("Search Stock", "Upload Rx / Inquire", "View Details", "Meet Our Pharmacist"). Currency uses `₹` with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
