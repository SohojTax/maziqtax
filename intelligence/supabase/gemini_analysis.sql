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

-- Public readers may see AI summaries only when the parent document is approved.
drop policy if exists "Public sees approved analyses" on public.mtie_analyses;
drop policy if exists "Public sees analyses of approved documents" on public.mtie_analyses;
create policy "Public sees approved analyses"
  on public.mtie_analyses for select to anon, authenticated
  using (
    review_status = 'approved'
    and exists (
      select 1 from public.mtie_documents d
      where d.id = document_id and d.workflow_status = 'approved'
    )
  );

-- Reviewers can update analysis review metadata only; AI-generated content is immutable from the panel.
drop policy if exists "Reviewers can update analysis review status" on public.mtie_analyses;
create policy "Reviewers can update analysis review status"
  on public.mtie_analyses for update to authenticated
  using (public.mtie_is_reviewer())
  with check (public.mtie_is_reviewer());

revoke update on public.mtie_analyses from authenticated;
grant update (review_status, reviewer_note, reviewed_at)
  on public.mtie_analyses to authenticated;
