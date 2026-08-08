# CostEducation architecture

## Purpose

CostEducation is an interactive teaching application. Its first template teaches restaurant economics through the sequence estimate, lock, reveal, compare, explain, and simulate. The application labels results as modeled operating profit rather than net income because financing, depreciation, income tax, and other accounting components are not yet modeled.

## Layer boundaries

The application is divided into four layers:

1. `src/domain` contains pure, typed calculation functions. It has no React, browser, or Supabase dependencies.
2. `src/state` coordinates the active restaurant scenario, student progress, submission lock, local demo persistence, and derived results.
3. `src/features`, `src/pages`, and `src/components` render routes and reusable interface elements. They consume domain results rather than reproducing formulas.
4. `src/lib` is the external-service boundary. Supabase initialization lives here and requires only the public project URL and browser-safe anonymous/publishable key.

The initial SQL schema lives in `supabase/migrations`. Database changes must be added through new migrations; an applied migration must not be edited.

## Routing

The route tree separates the student workflow, instructor workspace, and simulator:

- `/` introduces the learning model.
- `/student` shows progress and current modeled economics.
- `/student/restaurant`, `/student/menu`, `/student/customers`, `/student/staffing`, `/student/expenses`, `/student/review`, and `/student/results` form the student sequence.
- `/instructor`, `/instructor/scenarios`, and `/instructor/session/:id` provide the instructor foundation.
- `/simulator` provides post-reveal scenario exploration.

Every registered route renders a working page. Unknown paths render a not-found page with a route back to the product.

## State and persistence

Without Supabase environment variables, the application runs in labeled local demo mode and persists classroom state to browser storage. This mode is useful for UI demonstration but is not a security boundary.

With a configured Supabase project, the client boundary can support authenticated persistence. The current release provides the normalized schema and RLS foundation; end-to-end authentication and remote form persistence remain a later phase.

## Extensibility

Restaurant-specific profile, menu, staffing, and expense features sit behind shared monetary, period-normalization, P&L, and break-even calculations. Future business templates can reuse those primitives while defining their own operational inputs and expense catalogs.

## Dependency direction

```text
features/pages/components -> state -> domain
features/state            -> lib (Supabase boundary)
domain                    -> no application framework
```

The domain layer must never import React or Supabase. Database adapters must convert persisted integer-cent values into domain inputs at their boundary.
