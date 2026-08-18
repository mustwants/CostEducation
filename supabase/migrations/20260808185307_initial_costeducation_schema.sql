begin;

create extension if not exists pgcrypto;

create type public.app_role as enum ('student', 'instructor', 'admin');
create type public.session_status as enum ('draft', 'open', 'closed', 'archived');
create type public.student_submission_status as enum ('draft', 'submitted');
create type public.cost_classification as enum ('statutory', 'benchmark', 'scenario');
create type public.expense_period as enum ('hour', 'transaction', 'day', 'week', 'month', 'quarter', 'year');

create schema if not exists private;
revoke all on schema private from public, anon;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.restaurant_scenarios (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 120),
  description text not null default '',
  classification public.cost_classification not null default 'scenario',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.teaching_sessions (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.restaurant_scenarios(id) on delete restrict,
  created_by uuid not null references public.profiles(id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 120),
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{6,12}$'),
  status public.session_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

create table public.student_sessions (
  id uuid primary key default gen_random_uuid(),
  teaching_session_id uuid not null references public.teaching_sessions(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  status public.student_submission_status not null default 'draft',
  submitted_at timestamptz,
  simulation_unlocked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (teaching_session_id, student_id),
  check ((status = 'draft' and submitted_at is null) or (status = 'submitted' and submitted_at is not null))
);

create table public.restaurant_profiles (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid references public.restaurant_scenarios(id) on delete cascade,
  student_session_id uuid unique references public.student_sessions(id) on delete cascade,
  owner_user_id uuid not null references public.profiles(id) on delete restrict,
  restaurant_name text not null check (length(trim(restaurant_name)) between 1 and 120),
  state_code char(2) not null check (state_code ~ '^[A-Z]{2}$'),
  city text not null check (length(trim(city)) between 1 and 120),
  postal_code text not null check (postal_code ~ '^[0-9]{5}(-[0-9]{4})?$'),
  restaurant_type text not null check (restaurant_type in ('full_service', 'fast_casual', 'counter_service', 'cafe', 'diner', 'bar_grill')),
  seats integer not null check (seats >= 0),
  square_feet integer not null check (square_feet >= 0),
  days_open_per_week smallint not null check (days_open_per_week between 1 and 7),
  opens_at time not null,
  closes_at time not null,
  breakfast_offered boolean not null default false,
  lunch_offered boolean not null default false,
  dinner_offered boolean not null default false,
  alcohol_served boolean not null default false,
  takeout_available boolean not null default false,
  delivery_available boolean not null default false,
  owner_works_in_business boolean not null default false,
  average_party_size numeric(5,2) not null default 2 check (average_party_size > 0),
  average_table_minutes integer not null default 75 check (average_table_minutes > 0),
  expected_occupancy_bps integer not null default 6000 check (expected_occupancy_bps between 0 and 10000),
  expected_table_turns numeric(6,2) not null default 2 check (expected_table_turns >= 0),
  customers_per_day integer not null default 0 check (customers_per_day >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((scenario_id is not null)::integer + (student_session_id is not null)::integer = 1),
  check (opens_at <> closes_at)
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_profile_id uuid not null references public.restaurant_profiles(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 120),
  category text not null check (category in ('entree', 'appetizer', 'side', 'beverage', 'dessert', 'alcohol', 'other')),
  selling_price_cents bigint not null check (selling_price_cents >= 0),
  student_ingredient_cost_cents bigint not null check (student_ingredient_cost_cents >= 0),
  expected_servings_per_day numeric(10,2) not null check (expected_servings_per_day >= 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.staff_roles (
  id uuid primary key default gen_random_uuid(),
  restaurant_profile_id uuid not null references public.restaurant_profiles(id) on delete cascade,
  role_name text not null check (length(trim(role_name)) between 1 and 120),
  employee_count integer not null check (employee_count >= 0),
  hourly_wage_cents bigint not null check (hourly_wage_cents >= 0),
  regular_hours_per_employee_week numeric(6,2) not null check (regular_hours_per_employee_week between 0 and 168),
  overtime_hours_per_employee_week numeric(6,2) not null check (overtime_hours_per_employee_week between 0 and 168),
  is_tipped boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9_]+$'),
  name text not null check (length(trim(name)) between 1 and 120),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expense_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.expense_categories(id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9_]+$'),
  name text not null check (length(trim(name)) between 1 and 160),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.student_expense_estimates (
  id uuid primary key default gen_random_uuid(),
  student_session_id uuid not null references public.student_sessions(id) on delete cascade,
  expense_item_id uuid not null references public.expense_items(id) on delete restrict,
  amount_cents bigint not null check (amount_cents >= 0),
  period public.expense_period not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_session_id, expense_item_id)
);

create table public.scenario_expense_values (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.restaurant_scenarios(id) on delete cascade,
  expense_item_id uuid not null references public.expense_items(id) on delete restrict,
  modeled_amount_cents bigint not null check (modeled_amount_cents >= 0),
  period public.expense_period not null,
  classification public.cost_classification not null default 'scenario',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (scenario_id, expense_item_id)
);

create table public.scenario_sources (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.restaurant_scenarios(id) on delete cascade,
  expense_item_id uuid references public.expense_items(id) on delete cascade,
  classification public.cost_classification not null,
  source_name text not null check (length(trim(source_name)) > 0),
  source_url text,
  jurisdiction text,
  effective_from date,
  effective_to date,
  last_verified_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (effective_to is null or effective_from is null or effective_to >= effective_from)
);

create table public.scenario_expense_explanations (
  id uuid primary key default gen_random_uuid(),
  scenario_expense_value_id uuid not null unique references public.scenario_expense_values(id) on delete cascade,
  source_id uuid references public.scenario_sources(id) on delete set null,
  explanation text not null check (length(trim(explanation)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reveal_states (
  id uuid primary key default gen_random_uuid(),
  student_session_id uuid not null references public.student_sessions(id) on delete cascade,
  scenario_expense_value_id uuid not null references public.scenario_expense_values(id) on delete cascade,
  value_revealed_at timestamptz,
  explanation_revealed_at timestamptz,
  changed_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_session_id, scenario_expense_value_id),
  check (explanation_revealed_at is null or value_revealed_at is not null)
);

create table public.simulation_snapshots (
  id uuid primary key default gen_random_uuid(),
  student_session_id uuid not null references public.student_sessions(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 120),
  assumptions jsonb not null default '{}'::jsonb,
  results jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index restaurant_scenarios_created_by_idx on public.restaurant_scenarios(created_by);
create index teaching_sessions_scenario_id_idx on public.teaching_sessions(scenario_id);
create index teaching_sessions_created_by_idx on public.teaching_sessions(created_by);
create index student_sessions_student_id_idx on public.student_sessions(student_id);
create index student_sessions_teaching_session_id_idx on public.student_sessions(teaching_session_id);
create index restaurant_profiles_owner_user_id_idx on public.restaurant_profiles(owner_user_id);
create index restaurant_profiles_scenario_id_idx on public.restaurant_profiles(scenario_id);
create index menu_items_restaurant_profile_id_idx on public.menu_items(restaurant_profile_id);
create index staff_roles_restaurant_profile_id_idx on public.staff_roles(restaurant_profile_id);
create index expense_items_category_id_idx on public.expense_items(category_id);
create index student_expense_estimates_session_idx on public.student_expense_estimates(student_session_id);
create index scenario_expense_values_scenario_idx on public.scenario_expense_values(scenario_id);
create index scenario_sources_scenario_idx on public.scenario_sources(scenario_id);
create index reveal_states_student_session_idx on public.reveal_states(student_session_id);
create index simulation_snapshots_student_session_idx on public.simulation_snapshots(student_session_id);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function private.is_instructor_or_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('instructor', 'admin')
  );
$$;

create or replace function private.owns_restaurant_profile(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.restaurant_profiles
    where id = p_profile_id and owner_user_id = auth.uid()
  );
$$;

create or replace function private.guard_student_session_update()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, private
as $$
begin
  if not private.is_instructor_or_admin() then
    if new.student_id <> old.student_id
      or new.teaching_session_id <> old.teaching_session_id
      or new.simulation_unlocked_at is distinct from old.simulation_unlocked_at
      or old.status <> 'draft'
      or new.status <> 'submitted' then
      raise exception 'student session update is not permitted';
    end if;
    new.submitted_at := now();
  end if;
  return new;
end;
$$;

create or replace function private.student_reveals(p_student_session_id uuid)
returns table (
  expense_item_id uuid,
  expense_name text,
  student_amount_cents bigint,
  student_period public.expense_period,
  modeled_amount_cents bigint,
  modeled_period public.expense_period,
  classification public.cost_classification,
  explanation text,
  source_name text,
  source_url text,
  jurisdiction text,
  effective_from date,
  effective_to date,
  last_verified_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    item.id,
    item.name,
    estimate.amount_cents,
    estimate.period,
    case when reveal.value_revealed_at is not null then scenario_value.modeled_amount_cents end,
    case when reveal.value_revealed_at is not null then scenario_value.period end,
    case when reveal.value_revealed_at is not null then scenario_value.classification end,
    case when reveal.explanation_revealed_at is not null then explanation.explanation end,
    case when reveal.explanation_revealed_at is not null then source.source_name end,
    case when reveal.explanation_revealed_at is not null then source.source_url end,
    case when reveal.explanation_revealed_at is not null then source.jurisdiction end,
    case when reveal.explanation_revealed_at is not null then source.effective_from end,
    case when reveal.explanation_revealed_at is not null then source.effective_to end,
    case when reveal.explanation_revealed_at is not null then source.last_verified_at end
  from public.student_sessions student_session
  join public.teaching_sessions teaching_session on teaching_session.id = student_session.teaching_session_id
  join public.scenario_expense_values scenario_value on scenario_value.scenario_id = teaching_session.scenario_id
  join public.expense_items item on item.id = scenario_value.expense_item_id
  left join public.student_expense_estimates estimate
    on estimate.student_session_id = student_session.id
   and estimate.expense_item_id = item.id
  left join public.reveal_states reveal
    on reveal.student_session_id = student_session.id
   and reveal.scenario_expense_value_id = scenario_value.id
  left join public.scenario_expense_explanations explanation
    on explanation.scenario_expense_value_id = scenario_value.id
  left join public.scenario_sources source on source.id = explanation.source_id
  where student_session.id = p_student_session_id
    and student_session.student_id = auth.uid();
$$;

create or replace function public.get_student_reveals(p_student_session_id uuid)
returns table (
  expense_item_id uuid,
  expense_name text,
  student_amount_cents bigint,
  student_period public.expense_period,
  modeled_amount_cents bigint,
  modeled_period public.expense_period,
  classification public.cost_classification,
  explanation text,
  source_name text,
  source_url text,
  jurisdiction text,
  effective_from date,
  effective_to date,
  last_verified_at timestamptz
)
language sql
stable
security invoker
set search_path = pg_catalog, private
as $$
  select * from private.student_reveals(p_student_session_id);
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create trigger guard_student_session_update
  before update on public.student_sessions
  for each row execute function private.guard_student_session_update();

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles', 'restaurant_scenarios', 'teaching_sessions', 'student_sessions',
    'restaurant_profiles', 'menu_items', 'staff_roles', 'expense_categories',
    'expense_items', 'student_expense_estimates', 'scenario_expense_values',
    'scenario_sources', 'scenario_expense_explanations', 'reveal_states',
    'simulation_snapshots'
  ] loop
    execute format('create trigger set_%I_updated_at before update on public.%I for each row execute function private.set_updated_at()', table_name, table_name);
  end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.restaurant_scenarios enable row level security;
alter table public.teaching_sessions enable row level security;
alter table public.student_sessions enable row level security;
alter table public.restaurant_profiles enable row level security;
alter table public.menu_items enable row level security;
alter table public.staff_roles enable row level security;
alter table public.expense_categories enable row level security;
alter table public.expense_items enable row level security;
alter table public.student_expense_estimates enable row level security;
alter table public.scenario_expense_values enable row level security;
alter table public.scenario_sources enable row level security;
alter table public.scenario_expense_explanations enable row level security;
alter table public.reveal_states enable row level security;
alter table public.simulation_snapshots enable row level security;

create policy profiles_select_self_or_staff on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_instructor_or_admin()));
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy scenarios_staff_all on public.restaurant_scenarios for all to authenticated
  using ((select private.is_instructor_or_admin()))
  with check ((select private.is_instructor_or_admin()) and created_by = (select auth.uid()));

create policy teaching_sessions_staff_all on public.teaching_sessions for all to authenticated
  using ((select private.is_instructor_or_admin()))
  with check ((select private.is_instructor_or_admin()) and created_by = (select auth.uid()));
create policy teaching_sessions_student_select on public.teaching_sessions for select to authenticated
  using (exists (select 1 from public.student_sessions ss where ss.teaching_session_id = id and ss.student_id = (select auth.uid())));

create policy student_sessions_student_select on public.student_sessions for select to authenticated
  using (student_id = (select auth.uid()));
create policy student_sessions_student_insert on public.student_sessions for insert to authenticated
  with check (student_id = (select auth.uid()) and status = 'draft' and submitted_at is null);
create policy student_sessions_student_update_draft on public.student_sessions for update to authenticated
  using (student_id = (select auth.uid()) and status = 'draft')
  with check (student_id = (select auth.uid()));
create policy student_sessions_staff_all on public.student_sessions for all to authenticated
  using ((select private.is_instructor_or_admin())) with check ((select private.is_instructor_or_admin()));

create policy restaurant_profiles_owner_select on public.restaurant_profiles for select to authenticated
  using (owner_user_id = (select auth.uid()) or (select private.is_instructor_or_admin()));
create policy restaurant_profiles_owner_insert on public.restaurant_profiles for insert to authenticated
  with check (
    (select private.is_instructor_or_admin())
    or (
      owner_user_id = (select auth.uid())
      and scenario_id is null
      and exists (
        select 1 from public.student_sessions ss
        where ss.id = student_session_id and ss.student_id = (select auth.uid()) and ss.status = 'draft'
      )
    )
  );
create policy restaurant_profiles_owner_update on public.restaurant_profiles for update to authenticated
  using (owner_user_id = (select auth.uid()) or (select private.is_instructor_or_admin()))
  with check (
    (select private.is_instructor_or_admin())
    or (
      owner_user_id = (select auth.uid())
      and scenario_id is null
      and exists (
        select 1 from public.student_sessions ss
        where ss.id = student_session_id and ss.student_id = (select auth.uid()) and ss.status = 'draft'
      )
    )
  );

create policy menu_items_owner_all on public.menu_items for all to authenticated
  using ((select private.owns_restaurant_profile(restaurant_profile_id)) or (select private.is_instructor_or_admin()))
  with check ((select private.owns_restaurant_profile(restaurant_profile_id)) or (select private.is_instructor_or_admin()));
create policy staff_roles_owner_all on public.staff_roles for all to authenticated
  using ((select private.owns_restaurant_profile(restaurant_profile_id)) or (select private.is_instructor_or_admin()))
  with check ((select private.owns_restaurant_profile(restaurant_profile_id)) or (select private.is_instructor_or_admin()));

create policy expense_categories_authenticated_select on public.expense_categories for select to authenticated using (true);
create policy expense_categories_staff_all on public.expense_categories for all to authenticated
  using ((select private.is_instructor_or_admin())) with check ((select private.is_instructor_or_admin()));
create policy expense_items_authenticated_select on public.expense_items for select to authenticated using (true);
create policy expense_items_staff_all on public.expense_items for all to authenticated
  using ((select private.is_instructor_or_admin())) with check ((select private.is_instructor_or_admin()));

create policy student_estimates_owner_select on public.student_expense_estimates for select to authenticated
  using (exists (select 1 from public.student_sessions ss where ss.id = student_session_id and (ss.student_id = (select auth.uid()) or (select private.is_instructor_or_admin()))));
create policy student_estimates_owner_insert on public.student_expense_estimates for insert to authenticated
  with check (exists (select 1 from public.student_sessions ss where ss.id = student_session_id and ss.student_id = (select auth.uid()) and ss.status = 'draft'));
create policy student_estimates_owner_update on public.student_expense_estimates for update to authenticated
  using (exists (select 1 from public.student_sessions ss where ss.id = student_session_id and ss.student_id = (select auth.uid()) and ss.status = 'draft'))
  with check (exists (select 1 from public.student_sessions ss where ss.id = student_session_id and ss.student_id = (select auth.uid()) and ss.status = 'draft'));
create policy student_estimates_owner_delete on public.student_expense_estimates for delete to authenticated
  using (exists (select 1 from public.student_sessions ss where ss.id = student_session_id and ss.student_id = (select auth.uid()) and ss.status = 'draft'));

create policy scenario_values_staff_all on public.scenario_expense_values for all to authenticated
  using ((select private.is_instructor_or_admin())) with check ((select private.is_instructor_or_admin()));
create policy scenario_sources_staff_all on public.scenario_sources for all to authenticated
  using ((select private.is_instructor_or_admin())) with check ((select private.is_instructor_or_admin()));
create policy scenario_explanations_staff_all on public.scenario_expense_explanations for all to authenticated
  using ((select private.is_instructor_or_admin())) with check ((select private.is_instructor_or_admin()));
create policy reveal_states_staff_all on public.reveal_states for all to authenticated
  using ((select private.is_instructor_or_admin())) with check ((select private.is_instructor_or_admin()) and changed_by = (select auth.uid()));

create policy simulation_snapshots_owner_select on public.simulation_snapshots for select to authenticated
  using (created_by = (select auth.uid()) or (select private.is_instructor_or_admin()));
create policy simulation_snapshots_owner_insert on public.simulation_snapshots for insert to authenticated
  with check (created_by = (select auth.uid()));

revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.restaurant_scenarios to authenticated;
grant select, insert, update, delete on public.teaching_sessions to authenticated;
grant select, insert, update on public.student_sessions to authenticated;
grant select, insert, update on public.restaurant_profiles to authenticated;
grant select, insert, update, delete on public.menu_items to authenticated;
grant select, insert, update, delete on public.staff_roles to authenticated;
grant select, insert, update, delete on public.expense_categories to authenticated;
grant select, insert, update, delete on public.expense_items to authenticated;
grant select, insert, update, delete on public.student_expense_estimates to authenticated;
grant select, insert, update, delete on public.scenario_expense_values to authenticated;
grant select, insert, update, delete on public.scenario_sources to authenticated;
grant select, insert, update, delete on public.scenario_expense_explanations to authenticated;
grant select, insert, update, delete on public.reveal_states to authenticated;
grant select, insert on public.simulation_snapshots to authenticated;

revoke all on function private.handle_new_user() from public, anon, authenticated;
revoke all on function private.set_updated_at() from public, anon, authenticated;
revoke all on function private.guard_student_session_update() from public, anon, authenticated;
revoke all on function private.is_instructor_or_admin() from public, anon;
revoke all on function private.owns_restaurant_profile(uuid) from public, anon;
revoke all on function private.student_reveals(uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_instructor_or_admin() to authenticated;
grant execute on function private.owns_restaurant_profile(uuid) to authenticated;
grant execute on function private.student_reveals(uuid) to authenticated;
revoke all on function public.get_student_reveals(uuid) from public, anon;
grant execute on function public.get_student_reveals(uuid) to authenticated;

commit;
