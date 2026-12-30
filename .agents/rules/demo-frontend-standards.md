---
trigger: model_decision
description: Frontend-only dummy demo website rules, no-backend and no-database constraints, mock data handling, and UI smoothness standards for medora-demo.
---

# Frontend Demo Standards

## Scope Boundaries

- `medora-demo` is a frontend-only interactive demo website, not a production deployment.
- Do not introduce backend servers (`express`, `fastify`, `nestjs`, etc.), databases (`pg`, `mysql`, `mongodb`, `sqlite`, `prisma`, `drizzle`, `supabase`, etc.), `.sql` schemas, or server deployment configs (`Dockerfile`, `docker-compose.yml`).
- Keep all data client-side using clean mock datasets and optional browser `localStorage` persistence.

## Demo Quality Expectations

- Every visible button, navigation item, modal, form, search box, filter, and interactive control must work cleanly.
- Do not leave dead handlers (`onClick={() => {}}`), broken anchor placeholders (`href="#"`), or unfinished `TODO` UI stubs.
- Prioritize smooth transitions, responsive layouts, clear feedback states (loading, empty, success, validation), and clean code structure.
