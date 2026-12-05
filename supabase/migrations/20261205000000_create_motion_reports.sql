create table if not exists public.motion_reports (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  sync_id text not null check (length(sync_id) between 1 and 200),
  device_id text not null check (length(device_id) between 1 and 100),
  title text not null check (length(title) between 1 and 256),
  category text not null check (length(category) between 1 and 64),
  source text not null check (length(source) between 1 and 64),
  samples integer not null default 0 check (samples between 0 and 10000000),
  regions jsonb not null default '[]'::jsonb,
  report text not null default '' check (length(report) <= 2000),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  primary key (user_id, sync_id)
);

create index if not exists motion_reports_user_updated_at_idx
  on public.motion_reports (user_id, updated_at desc);

alter table public.motion_reports enable row level security;

drop policy if exists "Users can read their motion reports" on public.motion_reports;
create policy "Users can read their motion reports"
  on public.motion_reports for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can create their motion reports" on public.motion_reports;
create policy "Users can create their motion reports"
  on public.motion_reports for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can update their motion reports" on public.motion_reports;
create policy "Users can update their motion reports"
  on public.motion_reports for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can delete their motion reports" on public.motion_reports;
create policy "Users can delete their motion reports"
  on public.motion_reports for delete
  to authenticated
  using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.motion_reports to authenticated;
