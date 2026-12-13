-- ============================================================
-- Efika Creative Platform — Initial PostgreSQL Schema (Supabase)
-- Aligned with Capstone Report Bab IV ERD (7 Core Entities) +
-- ACC Figma v7.0 (Deal Link 01B, Auto-Account, Force PW Change,
-- Guard NDA, Master File Lock, & Direct Client-Designer Revision)
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles (extends auth.users)
create type public.user_role as enum ('client', 'admin', 'designer', 'creative_director');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone_wa text,
  company_name text,
  role public.user_role not null default 'client',
  must_change_password boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Service Catalog (ERD #2)
create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  code text not null,
  name text not null,
  tagline text not null,
  description text not null,
  deliverables text[] not null default '{}',
  base_price bigint not null check (base_price >= 0),
  estimated_days integer not null check (estimated_days > 0),
  cover_image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Leads & Consultation Requests (FR-01, FR-02)
create type public.lead_status as enum ('baru', 'follow_up', 'deal', 'batal');
create type public.lead_source as enum ('web_form', 'whatsapp', 'ai_escalation');

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  pic_name text not null,
  brand_name text not null,
  email text not null,
  phone_wa text not null,
  service_id uuid references public.services(id) on delete set null,
  service_category text not null,
  target_duration text,
  budget_range text,
  brief_summary text not null,
  source public.lead_source not null default 'web_form',
  status public.lead_status not null default 'baru',
  handled_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Quotations & Dedicated Deal Link 01B (ERD #3, FR-03)
create type public.quotation_status as enum (
  'draft', 'sent', 'sop_accepted', 'dp_submitted', 'verified', 'expired'
);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  deal_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  lead_id uuid references public.leads(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  client_name text not null,
  brand_name text not null,
  client_email text not null,
  client_wa text not null,
  service_title text not null,
  scope_brief text not null,
  total_amount bigint not null check (total_amount > 0),
  dp_amount bigint not null check (dp_amount > 0 and dp_amount <= total_amount),
  sop_accepted_at timestamptz,
  nda_enabled boolean not null default false,
  status public.quotation_status not null default 'sent',
  created_by uuid references public.profiles(id) on delete set null,
  expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now()
);

-- 5. Projects (ERD #4, FR-04..FR-06, NFR-06)
create type public.project_status as enum (
  'menunggu_dp', 'berjalan', 'menunggu_review', 'revisi', 'selesai'
);
create type public.payment_stage as enum (
  'unpaid', 'dp_verified', 'full_submitted', 'paid_full'
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  quotation_id uuid references public.quotations(id) on delete set null,
  client_id uuid not null references public.profiles(id) on delete restrict,
  pic_designer_id uuid references public.profiles(id) on delete set null,
  support_designer_ids uuid[] not null default '{}',
  title text not null,
  brand_name text not null,
  service_category text not null,
  brief_final text not null,
  total_value bigint not null check (total_value >= 0),
  progress_pct integer not null default 0 check (progress_pct >= 0 and progress_pct <= 100),
  status public.project_status not null default 'berjalan',
  payment_status public.payment_stage not null default 'dp_verified',
  nda_enabled boolean not null default false,
  deadline_at timestamptz not null,
  master_zip_path text,
  figma_master_url text,
  drive_final_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Project Milestones (5 Stages)
create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  step_order integer not null check (step_order between 1 and 5),
  title text not null,
  is_completed boolean not null default false,
  completed_at timestamptz,
  unique (project_id, step_order)
);

-- 7. Payments (DP 50%, Cicilan, Pelunasan 50%)
create type public.payment_term as enum ('dp', 'cicilan', 'pelunasan');
create type public.payment_method as enum ('transfer', 'qris', 'tunai_onsite');
create type public.payment_source as enum ('deal_link_01b', 'client_portal', 'admin_onsite');
create type public.verification_status as enum ('pending', 'verified', 'rejected');

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  project_id uuid references public.projects(id) on delete set null,
  quotation_id uuid references public.quotations(id) on delete set null,
  term_type public.payment_term not null,
  method public.payment_method not null,
  source public.payment_source not null default 'deal_link_01b',
  amount bigint not null check (amount > 0),
  proof_storage_path text,
  status public.verification_status not null default 'pending',
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  receipt_number text unique,
  notes text,
  created_at timestamptz not null default now()
);

-- 8. Project Design Files & Versions (View-Only Preview vs Master)
create table public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  version_label text not null,
  title text not null,
  preview_figma_url text,
  preview_drive_url text,
  thumbnail_url text,
  is_master boolean not null default false,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 9. Direct Client -> Designer Revisions (FR-09)
create type public.revision_status as enum ('menunggu', 'dikerjakan', 'selesai');

create table public.revisions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  file_version_id uuid references public.project_files(id) on delete set null,
  client_id uuid not null references public.profiles(id) on delete restrict,
  notes text not null,
  attachment_url text,
  status public.revision_status not null default 'menunggu',
  designer_reply text,
  resolved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Meeting Schedules (ERD #6, Google Calendar WIB & Meet H-1)
create type public.meeting_category as enum ('konsultasi', 'review_desain', 'final_handover');
create type public.meeting_status as enum ('menunggu', 'dikonfirmasi', 'selesai', 'dibatalkan');

create table public.meeting_schedules (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  category public.meeting_category not null default 'review_desain',
  scheduled_at timestamptz not null,
  meet_url text,
  notes text,
  status public.meeting_status not null default 'menunggu',
  reminder_h1_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- 11. Designer Incentives (ERD #5, FR-10)
create type public.incentive_status as enum ('menunggu_lunas', 'siap_cair', 'dicairkan');

create table public.incentives (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  designer_id uuid not null references public.profiles(id) on delete restrict,
  project_value bigint not null check (project_value >= 0),
  percentage numeric(5,2) not null default 25.00 check (percentage >= 0 and percentage <= 100),
  bonus_amount bigint generated always as (round(project_value * percentage / 100.0)) stored,
  status public.incentive_status not null default 'menunggu_lunas',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (project_id, designer_id)
);

-- 12. Public Portfolios & Articles SEO (NFR-02 + Guard NDA NFR-06)
create table public.portfolios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  source_project_id uuid unique references public.projects(id) on delete set null,
  title text not null,
  client_brand text not null,
  industry text not null,
  service_category text not null,
  year integer not null,
  summary text not null,
  challenge text,
  solution text,
  cover_image_url text,
  is_published boolean not null default true,
  published_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  excerpt text not null,
  content_md text not null,
  cover_image_url text,
  read_minutes integer not null default 4,
  is_published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 13. Chatbot AI Sessions (ERD #7, FR-08) & Audit Logs (FR-10)
create table public.chatbot_sessions (
  id uuid primary key default gen_random_uuid(),
  visitor_session_id text not null,
  messages jsonb not null default '[]'::jsonb,
  escalated_to_wa boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Guard Trigger: Block Publishing NDA Projects to Public Portfolio (NFR-06)
-- ============================================================
create or replace function public.enforce_nda_portfolio_guard()
returns trigger
language plpgsql
as $$
declare
  v_nda boolean;
begin
  if new.source_project_id is not null and new.is_published = true then
    select nda_enabled into v_nda from public.projects where id = new.source_project_id;
    if coalesce(v_nda, false) = true then
      raise exception 'NDA_GUARD_VIOLATION: Proyek dengan status NDA aktif tidak dapat dipublikasikan ke portofolio publik.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_enforce_nda_portfolio_guard
before insert or update on public.portfolios
for each row execute function public.enforce_nda_portfolio_guard();

-- Indexes for fast operational queries
create index idx_leads_status on public.leads(status);
create index idx_quotations_token on public.quotations(deal_token);
create index idx_projects_client on public.projects(client_id);
create index idx_projects_deadline on public.projects(deadline_at);
create index idx_payments_status on public.payments(status);
create index idx_revisions_project on public.revisions(project_id);
create index idx_audit_logs_created on public.audit_logs(created_at desc);
