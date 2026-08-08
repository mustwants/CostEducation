# Reveal security model

## Security objective

A student must not be able to retrieve instructor scenario values or explanations before an instructor reveals them for that student's teaching session. Hiding content with CSS, conditionally rendering data already present in browser state, or trusting a role sent by the browser does not satisfy this objective.

## Data separation

The initial schema separates public item identity from protected instructor data:

- `expense_categories` and `expense_items` describe the teaching taxonomy.
- `student_expense_estimates` stores the student's own answers.
- `scenario_expense_values` stores protected modeled values.
- `scenario_expense_explanations` stores protected explanatory prose.
- `scenario_sources` stores provenance and effective dates.
- `reveal_states` records independent value and explanation releases for one student session.

Students receive no direct RLS policy for scenario values, explanations, sources, or reveal-state rows. Those tables remain instructor/admin-only.

## Student projection

The browser calls `public.get_student_reveals(student_session_id)`. This security-invoker wrapper delegates to an ownership-checked function in the non-exposed `private` schema. The function:

1. requires the requested student session to belong to `auth.uid()`;
2. joins the scenario and the student's own estimate;
3. returns a modeled amount and classification only when `value_revealed_at` is set;
4. returns explanation and provenance only when `explanation_revealed_at` is set;
5. returns no data for another student's session.

The protected helper uses `SECURITY DEFINER` because it must read tables that students cannot query directly. It is kept outside the exposed `public` schema, has a fixed `search_path`, performs an explicit `auth.uid()` ownership check, and has public/anonymous execution revoked. The exposed wrapper remains `SECURITY INVOKER`.

## Role ownership

`profiles.role` defaults to `student` in the database trigger. Browser-provided user metadata is never used to assign `instructor` or `admin`. Authenticated users receive column-level permission to update only their own `display_name`; they cannot update the role column. Instructor/admin assignment therefore requires a trusted administrative database or server workflow.

## Submission locking

Students can create and modify estimates only while their `student_sessions.status` is `draft`. A database trigger permits a student session update only for the transition from draft to submitted and prevents students from changing ownership, teaching-session membership, or simulator-unlock fields. Instructor/admin policies support controlled reset and simulation release.

## Data API grants

RLS and SQL grants are both explicit. Anonymous access is revoked from application tables. Authenticated grants expose only the operations needed for RLS-protected workflows. This is intentional because Data API exposure settings and RLS solve different parts of the access-control boundary.

## Required verification before production

The migration has not been applied to a live project in this repository task. Before production use:

1. Start or link a Supabase project and apply the migration.
2. Run database lint/advisors.
3. Test as anonymous, student A, student B, instructor, and admin.
4. Confirm student A cannot query protected tables or request student B's projection.
5. Confirm hidden values and explanations are null in the student RPC response.
6. Confirm value and explanation reveals change independently.
7. Confirm students cannot update `profiles.role`, reveal rows, scenario values, `simulation_unlocked_at`, or submitted estimates.
8. Review Data API exposed-schema settings and generated grants.

Do not connect production data until these checks pass against the deployed database.
