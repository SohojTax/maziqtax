-- MAZIQ TAX Intelligence: secure human review access
-- Run once in Supabase SQL Editor after the base schema.
alter table public.mtie_documents
  add column if not exists record_scope text not null default 'unclassified',
  add column if not exists review_note text,
  add column if not exists reviewed_by uuid,
  add column if not exists reviewed_at timestamptz;

do $$ begin
  alter table public.mtie_documents
    add constraint mtie_documents_record_scope_check
    check (record_scope in ('new_legal_update','historical_reference','administrative_notice','unclassified'));
exception when duplicate_object then null;
end $$;

create table if not exists public.mtie_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.mtie_reviewers enable row level security;

create or replace function public.mtie_is_reviewer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.mtie_reviewers
    where user_id = auth.uid() and active = true
  );
$$;
revoke all on function public.mtie_is_reviewer() from public;
grant execute on function public.mtie_is_reviewer() to authenticated;

drop policy if exists "Reviewer can read own reviewer record" on public.mtie_reviewers;
create policy "Reviewer can read own reviewer record"
  on public.mtie_reviewers for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Reviewers can read documents for review" on public.mtie_documents;
create policy "Reviewers can read documents for review"
  on public.mtie_documents for select to authenticated
  using (public.mtie_is_reviewer());

drop policy if exists "Reviewers can update review decisions" on public.mtie_documents;
create policy "Reviewers can update review decisions"
  on public.mtie_documents for update to authenticated
  using (public.mtie_is_reviewer())
  with check (public.mtie_is_reviewer());

create table if not exists public.mtie_review_events (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.mtie_documents(id) on delete cascade,
  reviewer_id uuid not null references auth.users(id),
  previous_status text,
  new_status text not null,
  record_scope text not null,
  note text,
  created_at timestamptz not null default now()
);
alter table public.mtie_review_events enable row level security;

drop policy if exists "Reviewers can read review history" on public.mtie_review_events;
create policy "Reviewers can read review history"
  on public.mtie_review_events for select to authenticated
  using (public.mtie_is_reviewer());

drop policy if exists "Reviewers can add review history" on public.mtie_review_events;
create policy "Reviewers can add review history"
  on public.mtie_review_events for insert to authenticated
  with check (public.mtie_is_reviewer() and reviewer_id = auth.uid());

revoke update on public.mtie_documents from authenticated;
grant select on public.mtie_documents to authenticated;
grant update (workflow_status, record_scope, review_note, reviewed_by, reviewed_at)
  on public.mtie_documents to authenticated;
grant select on public.mtie_reviewers to authenticated;
grant select, insert on public.mtie_review_events to authenticated;

-- IMPORTANT: after creating a reviewer account in Supabase Authentication,
-- insert that user's UUID here. Never enable public sign-up for this panel.
-- insert into public.mtie_reviewers(user_id) values ('AUTH_USER_UUID');
