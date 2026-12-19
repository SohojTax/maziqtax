-- MAZIQ TAX Intelligence Engine
-- Run in Supabase SQL Editor. Public visitors can read approved content only.
create extension if not exists pgcrypto;

create table if not exists public.mtie_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('income_tax','vat','customs','budget','judgment','treaty','other')),
  source_url text not null unique,
  source_type text not null default 'html' check (source_type in ('html','rss','pdf_index','manual')),
  jurisdiction text not null default 'Bangladesh',
  active boolean not null default false,
  check_interval_minutes integer not null default 15 check (check_interval_minutes >= 5),
  last_checked_at timestamptz,
  last_status text,
  last_error text,
  created_at timestamptz not null default now()
);

create table if not exists public.mtie_documents (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.mtie_sources(id),
  title text not null,
  category text not null default 'other' check (category in ('income_tax','vat','customs','budget','judgment','treaty','other')),
  document_type text not null default 'unknown',
  reference_no text,
  publication_date date,
  effective_from date,
  effective_to date,
  source_url text not null,
  content_hash text not null,
  language text not null default 'unknown',
  extracted_text text,
  workflow_status text not null default 'detected'
    check (workflow_status in ('detected','extracted','analysis_draft','needs_review','approved','rejected','error')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique(source_id, content_hash)
);

create index if not exists mtie_documents_publication_date_idx
  on public.mtie_documents(publication_date desc);
create index if not exists mtie_documents_status_idx
  on public.mtie_documents(workflow_status);
create index if not exists mtie_documents_type_idx
  on public.mtie_documents(document_type);

create table if not exists public.mtie_document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.mtie_documents(id) on delete cascade,
  version_no integer not null,
  content_hash text not null,
  extracted_text text,
  source_url text not null,
  captured_at timestamptz not null default now(),
  unique(document_id, version_no)
);

create table if not exists public.mtie_analyses (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.mtie_documents(id) on delete cascade,
  model_name text,
  summary_bn text,
  summary_en text,
  key_changes jsonb not null default '[]'::jsonb,
  affected_tax_years text[] not null default '{}',
  legal_references jsonb not null default '[]'::jsonb,
  affected_taxpayer_groups text[] not null default '{}',
  effective_date_notes text,
  confidence numeric(5,2),
  review_status text not null default 'draft'
    check (review_status in ('draft','needs_review','approved','rejected')),
  reviewer_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists mtie_analyses_document_idx
  on public.mtie_analyses(document_id, created_at desc);

create table if not exists public.mtie_notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.mtie_documents(id) on delete cascade,
  channel text not null check (channel in ('telegram','email')),
  recipient_ref text not null,
  notification_type text not null default 'new_document',
  status text not null default 'pending' check (status in ('pending','sent','failed')),
  provider_message_id text,
  error_message text,
  attempted_at timestamptz not null default now(),
  sent_at timestamptz,
  unique(document_id, channel, recipient_ref, notification_type)
);

-- RLS: anonymous dashboard users can only read approved records.
alter table public.mtie_sources enable row level security;
alter table public.mtie_documents enable row level security;
alter table public.mtie_document_versions enable row level security;
alter table public.mtie_analyses enable row level security;
alter table public.mtie_notification_deliveries enable row level security;

drop policy if exists "Public sees active source names" on public.mtie_sources;
create policy "Public sees active source names"
  on public.mtie_sources for select to anon, authenticated
  using (active = true);

drop policy if exists "Public sees approved documents" on public.mtie_documents;
create policy "Public sees approved documents"
  on public.mtie_documents for select to anon, authenticated
  using (workflow_status = 'approved');

drop policy if exists "Public sees approved analyses" on public.mtie_analyses;
create policy "Public sees approved analyses"
  on public.mtie_analyses for select to anon, authenticated
  using (review_status = 'approved');

drop policy if exists "Public sees versions of approved documents" on public.mtie_document_versions;
create policy "Public sees versions of approved documents"
  on public.mtie_document_versions for select to anon, authenticated
  using (
    exists (
      select 1 from public.mtie_documents d
      where d.id = document_id and d.workflow_status = 'approved'
    )
  );

-- No anonymous policies for delivery logs: recipient addresses and operational errors are private.
