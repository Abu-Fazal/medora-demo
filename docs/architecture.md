---
name: "Medora Pharmacy — System Architecture & LLD"
description: "Lightweight feature-based modular architecture (microservice-ready frontend services), normalized data schemas, search/FEFO/filter algorithms, and fast-load performance blueprint for React + Vite + localStorage."
version: "1.0.0"
---

# Medora Pharmacy — `ARCHITECTURE.md`

> **For Antigravity / Dev Agent:** Build the app as **isolated feature modules (mini-services)** communicating strictly through `src/services/*` repository contracts—**UI components never read or write `localStorage` directly**. Any service can later swap `localStorage` for REST/GraphQL without touching a single page component.

---

## 1. High-Level Architecture (Modular Feature-Service Pattern)

```text
[ Public Routes (11) ]      [ Admin Routes (12 + Login) ]
          \                              /
           v                            v
    [ Feature UI Modules: src/features/<domain>/ ]
           |
           v
    [ Service Contracts: src/services/<domain>.service.js ]
           |
           +--> [ In-Memory Search Index & Cache (O(1) / prefix) ]
           +--> [ Validation & Algorithm Layer (src/core/algorithms/) ]
           +--> [ Repository Adapter: storage.adapter.js (localStorage) ]
                         |
                         v
           [ Seed Data: src/data/seeds/*.json (Schema v1) ]
```

**Why this works for a fast client demo:**
- Zero backend latency, instant CRUD feedback, refresh-safe persistence.
- Each feature behaves like an independent microservice slice (`api`, `hooks`, `components`, `utils`, `types`).
- Heavy libraries (`recharts`, `qrcode.react`, `papaparse`, `gsap`) load **only on routes that need them**.

---

## 2. Consistent Feature-Based Folder Structure

Naming rule: **lowercase `kebab-case` folders**, **PascalCase React components**, **`*.service.js`**, **`*.hooks.js`**, **`*.algo.js`**, **`*.seed.json`**.

```text
medora-pharmacy/
├── DESIGN.md
├── ANIMATION.md
├── ARCHITECTURE.md
├── index.html
├── postcss.config.js            # PostCSS pipeline (tailwindcss + autoprefixer)
├── tailwind.config.js           # All Medora WCAG colors, Poppins + Geist, 4px/8px spacing
├── vite.config.js               # Manual chunk splitting (vendor, charts, motion)
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── images/                  # Optimized WebP/PNG assets (lazy-loaded)
└── src/
    ├── main.jsx
    ├── App.jsx                  # Router + Lazy Routes + Suspense + ErrorBoundary
    │
    ├── styles/
    │   └── index.css            # ONLY allowed CSS file (@tailwind directives, :root vars, @media print)
    │
    ├── core/                    # Shared infrastructure (zero feature coupling)
    │   ├── config/
    │   │   ├── constants.js     # Storage keys, roles, Rx types, pagination limits
    │   │   └── routes.js        # Single source of truth for 11 public + 12 admin routes
    │   ├── storage/
    │   │   ├── storage.adapter.js  # Quota-safe get/set/batch/reset + schema version check
    │   │   └── eventBus.js         # Lightweight pub/sub so Admin edits sync Public live
    │   ├── algorithms/
    │   │   ├── searchIndex.algo.js # Normalized inverted-index + prefix trie-like lookup
    │   │   ├── fefoExpiry.algo.js  # FEFO (First Expired, First Out) priority sorting & alerts
    │   │   ├── filterEngine.algo.js# Fast Set-based multi-facet intersection filter
    │   │   ├── pricingDiff.algo.js # MRP/PTR/PTC/Discount calculator + immutable diff log
    │   │   └── pagination.algo.js  # Cursor/slice helper for 10,000+ SKU tables
    │   └── utils/
    │       ├── formatters.js    # ₹ INR currency, DD MMM YYYY dates, DL ID masks
    │       ├── validators.js    # Licence format, phone, GST, CSV schema validation
    │       └── debounce.js      # Search & resize debouncer
    │
    ├── data/
    │   └── seeds/               # Clean, domain-split dummy datasets
    │       ├── store.seed.json
    │       ├── licences.seed.json
    │       ├── pharmacists.seed.json
    │       ├── categories.seed.json
    │       ├── medicines.seed.json
    │       ├── batches.seed.json
    │       ├── pricing.seed.json
    │       ├── qrCodes.seed.json
    │       ├── cmsPages.seed.json
    │       ├── media.seed.json
    │       ├── seo.seed.json
    │       └── auditLogs.seed.json
    │
    ├── services/                # Microservice-style data layer (swap-ready for REST API)
    │   ├── auth.service.js      # Demo bypass login, session, RBAC guards
    │   ├── store.service.js     # Branches, profile, hours, holidays, contacts
    │   ├── licence.service.js   # Form 20/21 CRUD, expiry calculation
    │   ├── pharmacist.service.js# Staff CRUD, primary pharmacist flag, weekly roster
    │   ├── medicine.service.js  # SKU + Category CRUD, search index rebuild hook
    │   ├── inventory.service.js # Batches, qty steppers, bulk CSV, weekly audit flag
    │   ├── pricing.service.js   # MRP/PTR/PTC, discounts, append-only price history
    │   ├── qr.service.js        # QR config, scan counter, regenerate, history
    │   ├── cms.service.js       # Page Builder sections (EN/HI), banners, announcements
    │   ├── media.service.js     # Virtual file index, usage tracking ("Used In")
    │   ├── seo.service.js       # Meta per route, OG image, sitemap XML builder
    │   ├── audit.service.js     # Append-only activity log (actor, entity, diff, time)
    │   └── backup.service.js    # Export/Import full JSON snapshot + Reset Demo Data
    │
    ├── shared/                  # Reusable dumb UI & animation primitives
    │   ├── ui/                  # Button, Badge, Card, Input, Select, Toggle, Modal,
    │   │                        # Drawer, Tabs, DataTable, Skeleton, EmptyState
    │   ├── animations/          # SmoothScrollProvider, MagneticButton, CustomCursor,
    │   │                        # TextMaskReveal, ScrollReveal, ParallaxFrame,
    │   │                        # AnimatedCounter, InfiniteMarquee, PageTransition
    │   └── layouts/
    │       ├── PublicLayout.jsx # UtilityStrip + Navbar + Lenis + Footer
    │       └── AdminLayout.jsx  # Fixed 248px Sidebar + 64px Topbar (no Lenis hijack)
    │
    └── features/                # Isolated Feature Slices (Public + Admin paired cleanly)
        ├── home/                # HomePage + hero/bento/featured components
        ├── about/               # AboutPage + timeline/standards/gallery
        ├── store-profile/       # Admin StoreProfile + Public LocationPage & ContactPage
        ├── licences/            # Public LicencesPage + Admin LicenceManager
        ├── pharmacists/         # Public PharmacistPage + Admin PharmacistRoster
        ├── medicines/           # Public Listing/Details + Admin Medicines & Categories tab
        ├── inventory/           # Admin Inventory/Stock + BatchDrawer + CsvBulkModal
        ├── pricing/             # Admin PricingPage + PriceHistoryDrawer
        ├── qr-code/             # Admin QrStudio + PrintPosterPreview + ScanChart
        ├── page-builder/        # Admin PageBuilder (EN/HI tabs + live preview)
        ├── media-library/       # Admin MediaLibrary grid + Uploader
        ├── seo-settings/        # Admin SeoSettings + SnippetPreview + SitemapBuilder
        ├── legal/               # Public PrivacyPage, TermsPage, NotFoundPage (404)
        ├── auth/                # AdminLoginPage (1-click demo bypass)
        ├── dashboard/           # AdminDashboard + KPI cards + Recharts + Alerts
        └── settings/            # AdminSettings (Theme, RBAC, Password, Logs, Backup)
```

**Styling Contract (Tailwind CSS + PostCSS Only):**
All components, layouts, and pages MUST be styled exclusively with **Tailwind CSS utility classes** processed through PostCSS (`postcss.config.js` + `tailwind.config.js`). Creating normal/custom `.css`, `.scss`, `.sass`, or `.less` files outside the single whitelisted entry `src/styles/index.css` is strictly blocked by repository guardrails.

---

## 3. Low-Level System Design (LLD) — Normalized Data Schema

Every entity lives under its own namespaced `localStorage` key (`medora_v1_<entity>`) with a shared envelope:

```js
// Storage Envelope
{
  schemaVersion: 1,
  updatedAt: "2026-12-30T10:30:00Z",
  items: [ /* normalized records */ ]
}
```

### Core Entity Contracts (Foreign Key Relations)

| Entity (`key`) | Primary Key | Key Fields & Foreign Keys |
| :--- | :--- | :--- |
| `branches` | `branchId` | `name`, `isPrimary`, `licenceNo`, `address`, `phone`, `whatsapp`, `email`, `emergencyPhone`, `ownerName`, `description`, `logoUrl`, `photos[]`, `mapUrl`, `coords`, `hours[]`, `weeklyHolidays[]` |
| `licences` | `licenceId` | `branchId`, `formType` (`20/21/20B/21B/GST`), `number`, `holderName`, `licensedAddress`, `authority`, `validUntil`, `documentUrl`, `publicVisible`, `status` |
| `pharmacists` | `pharmacistId` | `branchId`, `name`, `qualification`, `regNo`, `photoUrl`, `experienceYrs`, `isPrimaryPublic`, `onDutyNow`, `shifts[]` |
| `categories` | `categoryId` | `name`, `slug`, `accentToken`, `description`, `sortOrder`, `visible` |
| `medicines` | `medicineId` | `categoryId`, `name`, `brandName`, `genericName`, `manufacturer`, `strength`, `dosageForm`, `packSize`, `schedule` (`OTC/H/H1`), `storageType` (`ROOM/COLD`), `imageUrl`, `isAvailable`, `publicVisible`, `updatedAt` |
| `batches` | `batchId` | `medicineId`, `branchId`, `batchNo`, `rackLocation`, `qty`, `reorderLevel`, `expiryDate`, `lastUpdatedAt` |
| `pricing` | `medicineId` | `mrp`, `consumerSellingPrice`, `ptr`, `ptc`, `discountPercent`, `manufacturerPriceListUrl`, `lastUpdatedAt` |
| `price_history` | `historyId` | `medicineId`, `oldMrp`, `newMrp`, `oldSelling`, `newSelling`, `changedBy`, `reason`, `changedAt` *(append-only)* |
| `qr_codes` | `qrId` | `label`, `destinationType`, `targetUrl`, `themeColor`, `showLogo`, `showLicence`, `format`, `scanCount`, `createdAt` |
| `cms_pages` | `sectionId` | `pageKey`, `order`, `visible`, `status` (`DRAFT/SCHEDULED/PUBLISHED`), `scheduledAt`, `content: { en: {}, hi: {} }` |
| `media` | `mediaId` | `filename`, `type`, `sizeBytes`, `url`, `usedIn[]`, `uploadedAt` |
| `seo` | `routeKey` | `title`, `description`, `canonical`, `ogImageUrl`, `noIndex` |
| `audit_logs` | `logId` | `actor`, `role`, `module`, `action` (`CREATE/UPDATE/DELETE/PUBLISH`), `entityId`, `summary`, `timestamp` *(capped last 500)* |

**Public vs. Internal Field Guard (LLD Rule):**
Public selectors (`getPublicMedicineView`) explicitly strip internal fields (`qty`, `batchNo`, `expiryDate`, `ptr`, `ptc`) unless a store config flag enables them—exposing only safe public badges (`In Stock` / `Low Stock` / `Out of Stock`, `MRP ₹`, `Salt`, `Rx Type`).

---

## 4. Core Algorithms (Fast, Lightweight, Zero Lag)

### 1. Inverted Index + Prefix Search (`searchIndex.algo.js`)
Rebuilt only when `medicines` changes—avoids full array `.toLowerCase().includes()` scans on every keystroke.
- **Build:** Tokenize `name`, `brandName`, `genericName`, `manufacturer`, `strength` into a `Map<tokenPrefix, Set<medicineId>>` (`O(N * T)` once on load/write).
- **Query:** Split input words → lookup matching `Set`s → intersect smallest set first → return sorted IDs in **`O(k)`** (`< 1ms` even for 5,000+ SKUs).
- **Debounced Input:** `120ms` debounce on search bars.

### 2. FEFO (First Expired, First Out) Batch Priority (`fefoExpiry.algo.js`)
Real pharmacy inventory algorithm:
- Sort batches ascending by `expiryDate` timestamp (`O(B log B)`).
- Classify each batch into buckets using threshold constants:
  - `EXPIRED`: `< today`
  - `CRITICAL`: `<= 30 days`
  - `WARNING`: `<= 90 days`
  - `HEALTHY`: `> 90 days`
- Aggregate Medicine-level status automatically (`qty === 0` → `OUT_OF_STOCK`, `qty <= reorderLevel` → `LOW_STOCK`, else `IN_STOCK`).

### 3. Set-Based Multi-Facet Filter Engine (`filterEngine.algo.js`)
- Pre-build lookup maps by `categoryId`, `schedule`, `dosageForm`, `storageType`, `stockStatus`.
- Intersect active filter `Set`s starting with the **smallest cardinality set** to minimize comparisons.

### 4. Immutable Pricing Diff Engine (`pricingDiff.algo.js`)
- Whenever `mrp`, `consumerSellingPrice`, `ptr`, `ptc`, or `discountPercent` changes:
  1. Compute effective price (`final = round2(base * (1 - discount / 100))`).
  2. Reject invalid inputs (`selling > mrp`, `discount < 0 || discount > 90`).
  3. Automatically push an immutable snapshot to `price_history` + trigger `audit.service.log()`.

### 5. Reactive Cross-Tab / Live Sync (`eventBus.js`)
- Emit `store:updated` events (`{ entity, action }`) on every write.
- Any mounted Public or Admin hook subscribed to that entity updates cleanly without reloading the page.

### 6. Quota-Safe Storage & Rollback (`storage.adapter.js`)
- Wraps `JSON.parse` / `localStorage.setItem` in `try/catch`.
- Catches `QuotaExceededError` cleanly (shows toast warning & suggests exporting backup / clearing old logs).
- Keeps in-memory mirror cache so repeated reads are **`O(1)`** with zero repeated `JSON.parse`.

---

## 5. Performance & Fast-Load Strategy

- **Route-Level Code Splitting:** Lazy-load every Admin route and heavy Public page via `React.lazy()` + `<Suspense fallback={<PageSkeleton />} />`. Initial landing bundle stays tiny.
- **Vite Manual Chunks (`vite.config.js`):**
  - `vendor-react`: `react`, `react-dom`, `react-router-dom`
  - `vendor-motion`: `gsap`, `lenis`, `motion`
  - `vendor-charts`: `recharts` *(loaded only on `/admin` & `/admin/qr-code`)*
  - `vendor-tools`: `qrcode.react`, `papaparse` *(loaded only on QR/CSV actions)*
- **Render Hygiene:**
  - Paginate tables (`20 rows/page` default) to keep DOM nodes under `< 600`.
  - Memoize derived search/filter results with `useMemo`.
  - Images use `loading="lazy"`, explicit `aspect-ratio` (zero CLS), and WebP format.
- **Animation Isolation:**
  - `Lenis` + `CustomCursor` load **only** inside `PublicLayout` — never inside `AdminLayout` (Admin stays razor-fast for data entry).

---

## 6. Error Handling & Resilience

- Top-level `ErrorBoundary` wrapping Public & Admin shells with a friendly `"Reset Demo State"` recovery button.
- CSV Bulk Import runs strict row-by-row schema validation (`validators.js`) and displays a dry-run preview (`Valid: 42 | Errors: 3`) before committing to `localStorage`.
- All destructive actions (`Delete`, `Regenerate QR`, `Reset Demo`) require an inline confirmation modal.
