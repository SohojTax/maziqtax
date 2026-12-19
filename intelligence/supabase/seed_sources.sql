-- Run after schema.sql. URLs below are official NBR listing pages.
-- Keep active=false until the first manual collector test passes.
insert into public.mtie_sources
  (name, category, source_url, source_type, active, check_interval_minutes)
values
  ('NBR Income Tax SROs', 'income_tax', 'https://nbr.gov.bd/regulations/sros/income-tax-sros/eng', 'html', false, 15),
  ('NBR Income Tax Publications', 'income_tax', 'https://nbr.gov.bd/publications/income-tax/eng', 'html', false, 30),
  ('NBR Budget and Tax SRO Index', 'budget', 'https://nbr.gov.bd/budget/budget/eng/ban', 'html', false, 30)
on conflict (source_url) do update set
  name = excluded.name,
  category = excluded.category,
  source_type = excluded.source_type,
  check_interval_minutes = excluded.check_interval_minutes;
