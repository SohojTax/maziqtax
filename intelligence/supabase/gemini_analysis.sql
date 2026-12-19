-- MTIE Gemini AI draft analysis fields
alter table public.mtie_analyses
  add column if not exists ai_suggested_scope text not null default 'unclassified',
  add column if not exists ai_scope_reason text,
  add column if not exists verification_warnings jsonb not null default '[]'::jsonb;

do $$ begin
  alter table public.mtie_analyses
    add constraint mtie_analyses_ai_scope_check
    check (ai_suggested_scope in ('new_legal_update','historical_reference','administrative_notice','unclassified'));
exception when duplicate_object then null;
end $$;

drop policy if exists "Reviewers can read analyses" on public.mtie_analyses;
create policy "Reviewers can read analyses"
  on public.mtie_analyses for select to authenticated
  using (public.mtie_is_reviewer());

grant select on public.mtie_analyses to authenticated;
