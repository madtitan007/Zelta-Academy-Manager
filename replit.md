# Zelta Training Academy — Management Platform

Enterprise fitness studio management system for Zelta Training Academy, La Puente, CA. Full-stack admin platform with 10 modules: Dashboard, Members, Schedule, Payments, Workouts, Nutrition, Analytics, Coaching, Reports, and Settings.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite, TailwindCSS, shadcn/ui, Recharts, Wouter

## Where things live

- **OpenAPI spec**: `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- **DB schema**: `lib/db/src/schema/` — one file per entity (members, classes, transactions, coaches, workouts, nutrition, settings, activity)
- **API routes**: `artifacts/api-server/src/routes/` — one file per domain
- **Frontend pages**: `artifacts/zelta/src/pages/` — 10 pages
- **Theme/CSS**: `artifacts/zelta/src/index.css` — Zelta black-and-gold design system
- **Logo**: `attached_assets/scar_face_lion_ORIGINAL_(1)_1780267787356.png`

## Architecture decisions

- Contract-first OpenAPI spec → codegen generates React Query hooks + Zod server schemas
- All color variables set to Zelta dark theme (black + gold) — dark-only app, no light mode
- Auth is localStorage-based (simple admin-only app, no user accounts needed)
- Google Fonts (Cinzel / Rajdhani / Barlow Condensed) imported as @import url() as first line of index.css
- JSX components must be in `.tsx` files — `auth.ts` holds the hook, `protected-route.tsx` holds the component

## Product

- **Login**: admin@zelta.com / admin123
- **Dashboard**: Live KPIs, revenue chart, attendance chart, membership distribution, recent activity feed
- **Members**: Searchable/filterable directory, add/edit modals
- **Schedule**: Weekly class grid with capacity bars, add class modal
- **Payments**: Transaction history, plan cards, revenue summary
- **Workouts**: Exercise library with filters, add exercises
- **Nutrition**: Daily macro tracking, meal log, daily totals
- **Analytics**: MRR / Churn / LTV / CAC, top classes, acquisition sources
- **Coaching**: Coach profile cards with ratings and specializations
- **Settings**: Studio info (507 N. Azusa Ave Suite A, La Puente CA 91744 · (626) 324-7482), notification toggles

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always re-run codegen after changing `lib/api-spec/openapi.yaml`: `pnpm --filter @workspace/api-spec run codegen`
- Body schema names in OpenAPI must use entity-shaped names (e.g. `MemberInput`) not operation-shaped (`CreateMemberBody`) to avoid TS2308 collisions
- The `numeric` Drizzle column returns strings — always wrap with `Number()` before returning from API routes
- `specializations` column is a text array — insert as JS array, Postgres handles casting
- JSX components (using `<>` fragments) must be in `.tsx` files not `.ts`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
