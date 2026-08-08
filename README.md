# CostEducation

CostEducation is an interactive teaching application for understanding the real economics of operating a small business. The initial restaurant template leads learners through:

> Student estimate → lock answer → instructor reveal → compare → explain → simulate

The central lesson is that revenue is not profit.

## Current implementation

The repository currently includes:

- A routed restaurant student workflow covering setup, menu, customers/capacity, staffing, expenses, review, and results.
- Functional local-demo instructor scenario management and reveal controls.
- A baseline-versus-modified economic simulator and scenario-derived `$20 meal` allocation.
- Integer-cent domain calculations with Vitest coverage.
- A Supabase client boundary, normalized initial PostgreSQL migration, RLS policies, server-owned role foundation, and protected reveal projection.
- Responsive Tailwind CSS styling with accessible forms, navigation, errors, and textual chart equivalents.

Authentication and remote Supabase persistence are not yet connected to the forms. Without environment variables, the application intentionally runs in same-device local demo mode. Local demo reveal controls are not a security boundary.

## Technology stack

- React 19
- TypeScript 6
- Vite 8
- React Router 7
- Tailwind CSS 4 through the official Vite plugin
- Supabase JavaScript 2 and Supabase CLI 2
- Vitest 4
- ESLint 10

Package versions are pinned exactly in `package.json` and `package-lock.json`.

## Local setup

Requirements:

- Node.js 24 or another version supported by the pinned tooling
- npm 11 or a compatible npm release
- Docker Desktop only when running the local Supabase stack

Install and run:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

The app remains usable in local demo mode when the Supabase variables are blank.

## Environment variables

Define these browser-safe values in `.env.local` for a Supabase-backed environment:

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Use the project URL and anonymous/publishable browser key from Supabase. Never place a service-role or secret key in a `VITE_` variable, browser code, Git, screenshots, or logs.

## Supabase setup

The repository pins the Supabase CLI as a development dependency.

For a local database:

```powershell
npm exec supabase -- start
npm exec supabase -- db push --local
npm exec supabase -- db lint --local --level error --fail-on error
```

For a remote project, authenticate the CLI, then link and dry-run before applying:

```powershell
npm exec supabase -- login
npm exec supabase -- link --project-ref YOUR_PROJECT_REF
npm exec supabase -- db push --linked --dry-run
npm exec supabase -- db push --linked
```

No remote migration is applied automatically. Review the project Data API exposed-schema settings and the migration's explicit grants before deployment.

## Development commands

```powershell
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

## Architecture

```text
src/
  app/          route composition
  components/   reusable accessible UI
  data/         catalogs and labeled demo assumptions
  domain/       pure money, revenue, payroll, P&L, and break-even logic
  features/     routed landing, student, instructor, and simulator features
  lib/          external-service clients
  state/        active scenario and demo persistence
  types/        application-facing models
  utils/        presentation formatting
supabase/
  migrations/   versioned PostgreSQL schema and RLS changes
docs/           architecture, calculation, and reveal-security details
```

Detailed documentation:

- [Architecture](docs/ARCHITECTURE.md)
- [Calculation formulas](docs/CALCULATIONS.md)
- [Reveal security](docs/REVEAL_SECURITY.md)

## Security principles

- Roles default to `student`; browser metadata cannot assign instructor/admin privileges.
- The service-role key is never used by the frontend.
- Every application table in the exposed `public` schema has RLS enabled.
- SQL grants and RLS policies are explicit and least-privilege oriented.
- Students cannot select protected scenario values, explanations, sources, or reveal-state tables directly.
- The student reveal RPC checks `auth.uid()` ownership and releases only the fields revealed for that student session.
- Submitted estimates are database-locked from student modification.

The migration still requires execution and authorization testing against a running Supabase instance before production use.

## Educational disclaimer

This simulator is an educational tool. Costs, tax obligations, insurance premiums, wage requirements, and operating results vary by business, location, entity structure, insurer, workforce, and other factors. Scenario values are not legal, tax, accounting, insurance, investment, or financial advice.
