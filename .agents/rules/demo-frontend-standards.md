---
trigger: model_decision
description: Frontend-only dummy demo website rules, no-backend and no-database constraints, mock data handling, and UI smoothness standards for medora-demo.
---

# Frontend Demo Standards

## Scope Boundaries

- `medora-demo` is a frontend-only interactive demo website, not a production deployment.
- Do not introduce backend servers (`express`, `fastify`, `nestjs`, etc.), databases (`pg`, `mysql`, `mongodb`, `sqlite`, `prisma`, `drizzle`, `supabase`, etc.), `.sql` schemas, or server deployment configs (`Dockerfile`, `docker-compose.yml`).
- Keep all data client-side using clean mock datasets and optional browser `localStorage` persistence.

## Styling Standards (Tailwind CSS + PostCSS Only)

- Use **Tailwind CSS + PostCSS** (`postcss.config.js` + `tailwind.config.js`) for all UI styling across every public and admin route.
- Keep **only one** CSS entry file in `src/`: `src/styles/index.css` (`@tailwind base; @tailwind components; @tailwind utilities;`, CSS root tokens, `@media print`, and reduced-motion rules).
- Never create standalone component or layout stylesheets (`*.css`, `*.module.css`, `*.scss`, `*.sass`, `*.less`).
- Strictly use Medora WCAG-verified color tokens (`forest-pine`, `primary`, `accent-terracotta-strong`, `cerulean-strong`, `amber-turmeric`, `page-canvas`, `stone-surface`) and only 2 fonts (`Poppins` + `Geist`).
- Never use glassmorphism (`backdrop-blur`) or purple/violet/indigo gradients.

## Demo Quality Expectations

- Every visible button, navigation item, modal, form, search box, filter, and interactive control must work cleanly.
- Do not leave dead handlers (`onClick={() => {}}`), broken anchor placeholders (`href="#"`), or unfinished `TODO` UI stubs.
- Prioritize smooth transitions, responsive layouts, clear feedback states (loading, empty, success, validation), and clean code structure.
