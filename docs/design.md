---
name: "Medora Apothecary & Retail Pharmacy"
description: "AI-ready design system, spacing grid, animation spec, and 88-feature demo blueprint (11 Public + 12 Admin screens) for React + Vite + localStorage."
version: "2.0.0"
target: "Interactive Client Demo (Zero Backend — Dummy JSON + localStorage)"
fonts: ["Poppins", "Geist"]
---

# Medora Apothecary & Retail Pharmacy — `DESIGN.md`

> **AI Agent Instruction (Antigravity):** Read this file completely before generating code. Use **only** the tokens, 2 fonts (`Poppins` + `Geist`), routes, and `localStorage` architecture defined here. **Do NOT invent extra screens**, purple gradients, glassmorphism, or placeholder copy.

---

## 1. Visual Direction & Anti-AI-Slop Rules

- **Style:** Swiss-editorial clinical pharmacy blended with warm modern apothecary vibrancy. Crisp flat surfaces, asymmetric bento grids, sharp `1px` architectural borders (`#E4E2DC`), and tactile color-coded status pills.
- **Strictly Forbidden:**
  - Purple, violet, or indigo gradients anywhere.
  - Neon glows, blurry floating 3D blobs, or glassmorphism (`backdrop-blur`).
  - Generic centered SaaS hero layouts with two bland pills or identical 3-column icon-in-circle grids.
  - `Lorem ipsum` copy or fake placeholder metrics — use realistic Indian pharmacy data (Form 20/21 licence IDs, salts, batch numbers, ₹ MRP/PTR/PTC).
  - Adding any font other than **Poppins** and **Geist**.
  - Writing normal/custom CSS stylesheets (`.css`, `.scss`, `.sass`, `.less`) for components or layouts — **Tailwind CSS + PostCSS only** (only the single Tailwind entry `src/styles/index.css` is permitted).
  - Inventing standalone screens outside the exact route map in Section 7.

---

## 2. Fixed Color System (WCAG AA Contrast Verified)

All color mismatches from the raw Stitch export have been fixed:
- Added `--color-accent-terracotta-strong` (`#C93D22`) for crisp **white text on buttons** (`5.03:1` AA pass; `#E04F33` + white was `3.94:1`).
- Replaced off-brand `#131313` on Cerulean with `--color-cerulean-strong` (`#0369A1`) + `#FFFFFF` (`5.93:1` AA pass).
- Kept `#111817` Ink Charcoal on Amber (`5.65:1` AA pass) and on all pastel tint surfaces.

```css
:root {
  /* Surfaces & Structural Borders */
  --color-page-canvas: #FAF9F6;
  --color-card-surface: #FFFFFF;
  --color-stone-surface: #F1EFEA;
  --color-border-architectural: #E4E2DC;
  --color-border-strong: #D0CDC4;

  /* Deep Authority Anchor (Top Strip, Sidebar, Footer) */
  --color-forest-pine: #0B2E26;
  --color-forest-pine-hover: #124237;
  --color-on-forest-pine: #FFFFFF; /* 14.65:1 AAA */

  /* Primary Brand — Verified / In Stock / Published */
  --color-primary: #0F766E;
  --color-primary-hover: #0B5D57;
  --color-on-primary: #FFFFFF; /* 5.47:1 AA */
  --color-primary-tint: #E6F4F1;
  --color-on-primary-tint: #0B2E26;

  /* Focus Accent — Primary CTA / Rx Tags / Critical Alerts */
  --color-accent-terracotta: #E04F33; /* icons, borders, active bars */
  --color-accent-terracotta-strong: #C93D22; /* button fills with white text */
  --color-accent-terracotta-hover: #B1331B;
  --color-on-accent-terracotta: #FFFFFF; /* 5.03:1 AA on strong */
  --color-terracotta-tint: #FDECE8;
  --color-on-terracotta-tint: #111817;

  /* Warning / Low Stock / OTC / Expiring Soon */
  --color-amber-turmeric: #D97706;
  --color-on-amber-turmeric: #111817; /* 5.65:1 AA */
  --color-amber-tint: #FEF3C7;
  --color-on-amber-tint: #111817;

  /* Clinical Info / Cold Chain / Composition / Map */
  --color-cerulean-blue: #0284C7; /* icons, strokes, borders */
  --color-cerulean-strong: #0369A1; /* fills with white text */
  --color-on-cerulean: #FFFFFF; /* 5.93:1 AA on strong */
  --color-cerulean-tint: #E0F2FE;
  --color-on-cerulean-tint: #111817;

  /* Typography Ink */
  --color-ink-charcoal: #111817; /* 17.09:1 AAA on canvas */
  --color-muted-slate: #52605C; /* 6.26:1 AA+ on canvas */
  --color-disabled: #8A9692;
}
```

---

## 3. Strict 2-Font Typography System (`Poppins` + `Geist`)

Load via Google Fonts in `index.html`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Poppins:wght@500;600;700;800&display=swap" rel="stylesheet" />
```

- **Font 1 — `Poppins`** (Weights: `500, 600, 700, 800`, tracking `-0.025em`): Display headlines, section titles, brand wordmark, KPI numbers, timeline years, 404 numeral.
- **Font 2 — `Geist`** (Weights: `400, 500, 600`, `font-variant-numeric: tabular-nums` for prices, stock counts, batch codes, licence IDs, phone numbers, dates): All body copy, nav items, buttons, badges, inputs, tables.

```css
:root {
  --font-display: "Poppins", system-ui, sans-serif;
  --font-sans: "Geist", system-ui, sans-serif;
}

.tabular-nums { font-variant-numeric: tabular-nums; }
```

| Token | Font | Size (Desktop / Mobile) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-xl` | Poppins | `52px` / `32px` | 800 | `1.12` | `-0.025em` |
| `headline-lg` | Poppins | `36px` / `28px` | 700 | `1.18` | `-0.025em` |
| `headline-md` | Poppins | `24px` / `20px` | 700 | `1.25` | `-0.025em` |
| `headline-sm` | Poppins | `18px` / `16px` | 600 | `1.33` | `-0.02em` |
| `kpi-lg` | Poppins | `28px` / `24px` | 700 | `1.20` | `-0.025em` |
| `body-lg` | Geist | `17px` / `16px` | 400 | `1.55` | `0em` |
| `body-md` | Geist | `15px` / `15px` | 400 | `1.50` | `0em` |
| `body-sm` | Geist | `13px` / `13px` | 400 | `1.45` | `0em` |
| `label-lg` | Geist | `14px` / `14px` | 600 | `1.40` | `0em` |
| `label-md` | Geist | `13px` / `13px` | 500 | `1.38` | `0em` |
| `label-sm` | Geist | `12px` / `12px` | 500 | `1.33` | `0.01em` |

---

## 4. Consistent Spacing, Grid & Shape Tokens (Strict 4px/8px Grid)

```css
:root {
  /* Spacing Scale */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;

  /* Layout Dimensions */
  --container-max: 1320px;
  --page-x-desktop: 48px;
  --page-x-tablet: 24px;
  --page-x-mobile: 16px;
  --utility-bar-h: 36px;
  --navbar-h: 68px;
  --admin-sidebar-w: 248px;
  --admin-topbar-h: 64px;

  /* Border Radius */
  --radius-sm: 6px;
  --radius-default: 8px; /* buttons, inputs */
  --radius-md: 10px;     /* admin cards, tables */
  --radius-lg: 12px;     /* public bento tiles */
  --radius-xl: 14px;     /* hero frames */
  --radius-full: 9999px; /* pills, status dots */

  /* Flat Architectural Elevation (NO heavy shadows / NO blur) */
  --border-card: 1px solid var(--color-border-architectural);
  --shadow-focus: 0 0 0 3px rgba(15, 118, 110, 0.22);
  --shadow-popover: 0 8px 24px rgba(11, 46, 38, 0.08);
}
```

- **Grid Consistency:**
  - Public sections use `padding-inline: var(--page-x-desktop)` (`24px` tablet, `16px` mobile) and `max-width: var(--container-max)`.
  - Card internal padding: `24px` desktop (`16px` compact/mobile).
  - Bento/grid gap: `24px` desktop (`16px` mobile).
  - Section vertical rhythm: `64px` desktop (`48px` mobile).

---

## 5. Animation System (`Lenis` + `Motion` + `GSAP`)

Updated from the raw Stitch file to support the requested **animated client demo** while keeping clinical restraint (no cheesy bounce slop):

- **Lenis (Smooth Scroll):** Wrap the public site layout in a single Lenis instance (`lerp: 0.08`, `smoothWheel: true`). Sync Lenis scroll events with `ScrollTrigger.update` and drive via `gsap.ticker`. Disable Lenis inside overflow drawers/tables (`data-lenis-prevent`).
- **GSAP + ScrollTrigger + Ease:**
  - Use custom clinical easing: `power3.out` (default reveals), `expo.out` (hero headlines & KPI count-ups), `power2.inOut` (section wipes/panels).
  - Hero reveal on load: Stagger eyebrow, H1 (`y: 20 -> 0`), search bar, and bento tiles (`stagger: 0.08`).
  - ScrollTrigger section reveals: Cards & timeline rows fade/slide (`y: 18 -> 0`, `duration: 0.6`, `once: true`, trigger `top 85%`).
  - Animated KPI Counters on Home & Admin Dashboard (`tabular-nums`).
- **Motion (Framer Motion):**
  - Page route transitions (`AnimatePresence`, crisp `0.22s` fade + `6px` vertical settle).
  - Interactive layout animations: filter chips, underline tab indicators (`layoutId`), slide-over Add/Edit drawers, modals, and FAQ accordions.
  - Micro-interactions: `translateY(-1px)` on button hover, subtle arrow nudge (`x: 3px`).
- **Accessibility:** Respect `prefers-reduced-motion: reduce` (skip scroll reveals & Lenis smoothing).

---

## 6. Tech Stack & Demo Architecture

- **Framework:** React + Vite + React Router
- **Styling & Fonts:** **Tailwind CSS v3 + PostCSS + Autoprefixer only** (`tailwind.config.js` mapping all exact WCAG color/typography/spacing/radius tokens + `postcss.config.js` + single entry `src/styles/index.css`). Zero standalone component `.css` files. Fonts: `Poppins` + `Geist` + Lucide React icons.
- **Zero-Backend Data Layer:** Dummy JSON seeds + `localStorage` persistence wrapper (`src/core/storage/storage.adapter.js`) with a **"Reset Demo Data"** button in Settings.
- **Animations:** `lenis`, `motion` (Framer Motion), `gsap` (`ScrollTrigger`, custom eases)
- **Utilities:** `recharts` (dashboard & scan graphs), `qrcode.react` (PNG/SVG QR & print poster), `papaparse` (CSV bulk import/export), `react-hot-toast` (action feedback)
- **Deployment:** Vercel or Netlify (static SPA rewrite config)

```text
tailwind.config.js   # Exact WCAG tokens, Poppins + Geist, 4px/8px grid
postcss.config.js    # PostCSS pipeline (tailwindcss + autoprefixer)
src/
├── styles/
│   └── index.css    # ONLY allowed CSS file (@tailwind base/components/utilities + @media print)
├── data/            # seedData.js (realistic Indian pharmacy JSON), storage.js (CRUD helpers)
├── hooks/           # useLenis.js, useStore.js, useGsapReveal.js
├── components/
│   ├── common/      # Button, Badge, Card, Input, Table, Modal, Drawer, Tabs, Toast
│   ├── public/      # UtilityStrip, Navbar, Footer, MedicineCard, LicenceCard
│   └── admin/       # AdminShell, Sidebar, Topbar, StatCard, CsvImporter
├── pages/
│   ├── public/      # 11 Public Pages
│   └── admin/       # AdminLogin + 12 Exact Admin Pages
└── App.jsx          # Router + Motion AnimatePresence + Lenis wrapper
```

---

## 7. Complete Route Map (Strict Lock — Zero Invented Screens)

### Public Website (11 Routes)
1. `/` — Home (Hero, Live Search, Bento Categories, Featured Stock, Trust Strip, Pharmacist Spotlight)
2. `/about` — About Us (Story, Timeline, Quality Standards, Gallery)
3. `/medicines` — Medicine / Stock Listing (Filters, Search, Grid/Table Toggle)
4. `/medicines/:id` — Medicine Details (Salt, MRP, Rx Badge, Specs Tabs, Substitutes)
5. `/licences` — Licence Details (Form 20/21 Cards, Verification Table, Audit Strip)
6. `/pharmacist` — Pharmacist Details (Chief + Duty Staff, Reg. No., Weekly Roster)
7. `/contact` — Contact Us (Emergency Line, WhatsApp, Inquiry Form, FAQ)
8. `/location` — Store Location (Map Preview, Directions, Hours, Accessibility)
9. `/privacy-policy` — Privacy Policy (Plain-English Summary + Sticky TOC)
10. `/terms` — Terms & Conditions (Return Matrix + Sticky TOC)
11. `*` — 404 Error Page (Capsule 404 Graphic, Search, Recovery Cards)

### Admin Panel (Login + Exact 12 Sidebar Routes)
0. `/admin/login` — Secure Demo Login (**1-click "Enter Demo Admin" bypass**, zero credentials needed)
1. `/admin` — **Dashboard** (KPIs, Recharts Analytics, Weekly Stock Reminder, Last Update Tracking)
2. `/admin/store-profile` — **Store Profile** (Multi-branch Switcher, Logo, Owner, Phone, WhatsApp, Email, Photos, Hours, Holidays, Maps, Emergency)
3. `/admin/licences` — **Drug Licence** (Licence No., Holder Name, Licensed Address, PDF Upload/Preview, Expiry Alerts, CRUD)
4. `/admin/pharmacist` — **Pharmacist** (Name, Reg. No., Photo Upload, Duty Roster Matrix, CRUD)
5. `/admin/medicines` — **Medicines** (Tabs: `All Medicines` | `Categories` — Full CRUD, CSV Import, Filters, Rx/Strength/Dosage)
6. `/admin/inventory` — **Inventory / Stock** (Weekly Update Bar, Batch/Expiry, Internal Qty Stepper, Bulk Stock Update, CSV)
7. `/admin/pricing` — **Pricing** (MRP, Consumer Selling, PTR, PTC, Manufacturer Price List, Discounts, Price History Drawer)
8. `/admin/qr-code` — **QR Code** (Auto-gen, Branded Logo, PNG/SVG Download, Print-Ready A4/A5 Poster, Counter URL, Scan Analytics, Regenerate)
9. `/admin/page-builder` — **Page Builder** (Tabs: `Homepage` | `Sections` | `Banners` | `Announcements` | `Contact` + EN/HI Toggle, Preview, Draft/Schedule/Publish)
10. `/admin/media` — **Media Library** (Asset Grid, Category Filters, Upload/Replace/Delete/Copy URL)
11. `/admin/seo` — **SEO Settings** (Meta Title/Desc, Char Counter, OG Image, `sitemap.xml` Manager, Google Snippet Preview)
12. `/admin/settings` — **Settings** (Tabs: `Theme & Colors` | `Roles & Permissions` | `Security & Password` | `Activity Logs` | `Backup & Data` + Reset Demo Data)

---

## 8. `localStorage` CRUD & Interactive Demo Guarantees

- **Zero Auth Friction:** `/admin/login` shows pre-filled demo credentials AND a primary `"Enter Demo Dashboard"` button.
- **Full Persistence:** Every Create, Read, Update, Delete, Toggle, Reorder, Import CSV, and Theme edit writes immediately to `localStorage` under `medora_demo_v1_*` keys and updates the **Public Website** live (e.g., edit a medicine price or hide a section in Admin → open `/` to see it reflected immediately!).
- **Safe Demo Reset:** Settings → Backup & Data includes `"Reset to Seed Data"` to restore clean demo state before every client presentation.

---

## 9. 6-Phase Build Roadmap for Antigravity

- **Phase 1:** Scaffold Vite + React, `tokens.css`, Google Fonts, Lenis + GSAP setup, `seedData.js` + `storage.js` CRUD store, Public Header/Footer & Admin Shell.
- **Phase 2:** Public Core — Home, About Us, Medicines Listing, Medicine Details (with live filters & GSAP ScrollTrigger).
- **Phase 3:** Public Trust & Legal — Licences, Pharmacist, Contact, Location, Privacy, Terms, 404.
- **Phase 4:** Admin Core — Login, Dashboard (Recharts), Store Profile (multi-branch), Drug Licence, Pharmacist.
- **Phase 5:** Admin Inventory — Medicines (+ Categories tab), Inventory / Stock (batch/expiry/CSV bulk), Pricing (MRP/PTR/PTC/History).
- **Phase 6:** Admin Tools & Polish — QR Code Studio (PNG/SVG/Print), Page Builder (EN/HI), Media Library, SEO Settings, Settings (RBAC/Logs/Backup) + Motion polish & Vercel deploy.
