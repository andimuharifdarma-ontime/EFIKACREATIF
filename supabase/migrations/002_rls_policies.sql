-- ============================================================
-- Efika Creative Platform — Row Level Security (RLS) Policies
-- Enforces FR-07 (RBAC), NFR-03 (Access Control), & NFR-06 (Data Isolation)
-- ============================================================

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.leads enable row level security;
alter table public.quotations enable row level security;
alter table public.projects enable row level security;
alter table public.project_milestones enable row level security;
alter table public.payments enable row level security;
alter table public.project_files enable row level security;
alter table public.revisions enable row level security;
alter table public.meeting_schedules enable row level security;
alter table public.incentives enable row level security;
alter table public.portfolios enable row level security;
alter table public.articles enable row level security;
alter table public.chatbot_sessions enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_studio_staff()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('designer', 'creative_director')
  );
$$;

-- PROFILES: users view own profile; admin manages all; studio views staff/clients on projects
create policy "profiles_select_self_or_staff" on public.profiles
  for select using (
    id = auth.uid()
    or public.current_user_role() = 'admin'
    or public.is_studio_staff()
  );

create policy "profiles_update_self_or_admin" on public.profiles
  for update using (
    id = auth.uid() or public.current_user_role() = 'admin'
  );

-- PUBLIC CATALOGS: anyone can read active services, published portfolios, and published articles
create policy "services_public_read" on public.services
  for select using (is_active = true or public.current_user_role() = 'admin');

create policy "services_admin_write" on public.services
  for all using (public.current_user_role() = 'admin');

create policy "portfolios_public_read" on public.portfolios
  for select using (
    is_published = true
    or public.current_user_role() = 'admin'
    or public.is_studio_staff()
  );

create policy "portfolios_studio_write" on public.portfolios
  for all using (
    public.current_user_role() = 'admin' or public.is_studio_staff()
  );

create policy "articles_public_read" on public.articles
  for select using (
    is_published = true
    or public.current_user_role() = 'admin'
    or public.is_studio_staff()
  );

create policy "articles_studio_write" on public.articles
  for all using (
    public.current_user_role() = 'admin' or public.is_studio_staff()
  );

-- LEADS: public can submit consultation brief (FR-01); only admin reads/updates
create policy "leads_public_insert" on public.leads
  for insert with check (true);

create policy "leads_admin_manage" on public.leads
  for all using (public.current_user_role() = 'admin');

-- QUOTATIONS: admin full access; authenticated client sees own email's quotation
-- (Dedicated /deal/[token] access is mediated securely via server route handler verifying token + email)
create policy "quotations_admin_manage" on public.quotations
  for all using (public.current_user_role() = 'admin');

create policy "quotations_client_select_own" on public.quotations
  for select using (
    lower(client_email) = lower((select email from public.profiles where id = auth.uid()))
  );

-- PROJECTS: client ONLY sees own projects (NFR-06); admin & studio see shared projects
create policy "projects_select_scoped" on public.projects
  for select using (
    client_id = auth.uid()
    or public.current_user_role() = 'admin'
    or public.is_studio_staff()
  );

create policy "projects_admin_studio_update" on public.projects
  for update using (
    public.current_user_role() = 'admin' or public.is_studio_staff()
  );

create policy "projects_admin_insert" on public.projects
  for insert with check (public.current_user_role() = 'admin');

-- MILESTONES, FILES, REVISIONS, MEETINGS, PAYMENTS
create policy "milestones_select_scoped" on public.project_milestones
  for select using (
    exists (
      select 1 from public.projects p
      where p.id = project_id
        and (p.client_id = auth.uid() or public.current_user_role() = 'admin' or public.is_studio_staff())
    )
  );

create policy "milestones_staff_write" on public.project_milestones
  for all using (public.current_user_role() = 'admin' or public.is_studio_staff());

create policy "files_select_scoped" on public.project_files
  for select using (
    exists (
      select 1 from public.projects p
      where p.id = project_id
        and (
          public.current_user_role() = 'admin'
          or public.is_studio_staff()
          or (
            p.client_id = auth.uid()
            and (is_master = false or (p.progress_pct = 100 and p.payment_status = 'paid_full'))
          )
        )
    )
  );

create policy "files_studio_write" on public.project_files
  for all using (public.current_user_role() = 'admin' or public.is_studio_staff());

create policy "revisions_select_scoped" on public.revisions
  for select using (
    client_id = auth.uid() or public.is_studio_staff() or public.current_user_role() = 'admin'
  );

create policy "revisions_client_insert" on public.revisions
  for insert with check (client_id = auth.uid());

create policy "revisions_studio_update" on public.revisions
  for update using (public.is_studio_staff());

create policy "payments_select_scoped" on public.payments
  for select using (
    public.current_user_role() = 'admin'
    or exists (
      select 1 from public.projects p where p.id = project_id and p.client_id = auth.uid()
    )
  );

create policy "payments_admin_manage" on public.payments
  for all using (public.current_user_role() = 'admin');

create policy "meetings_select_scoped" on public.meeting_schedules
  for select using (
    client_id = auth.uid() or public.current_user_role() = 'admin' or public.is_studio_staff()
  );

create policy "meetings_client_insert" on public.meeting_schedules
  for insert with check (client_id = auth.uid() or public.current_user_role() = 'admin');

create policy "meetings_admin_update" on public.meeting_schedules
  for update using (public.current_user_role() = 'admin' or public.is_studio_staff());

create policy "incentives_select_scoped" on public.incentives
  for select using (
    designer_id = auth.uid() or public.current_user_role() in ('admin', 'creative_director')
  );

create policy "incentives_admin_write" on public.incentives
  for all using (public.current_user_role() = 'admin');

create policy "chatbot_public_insert" on public.chatbot_sessions
  for insert with check (true);

create policy "audit_logs_staff_select" on public.audit_logs
  for select using (
    actor_id = auth.uid() or public.current_user_role() = 'admin' or public.is_studio_staff()
  );
