-- =============================================================================
-- Add Portuguese (pt, Brazilian) as a 5th supported locale.
--
-- Storage was already open (card_translations etc. have no CHECK on `locale`);
-- the three real gates were kb_effective_locale (coerced any unknown locale to
-- 'en'), kb_regconfig (no Portuguese FTS config, so pt search fell back to the
-- English stemmer), and profiles.default_locale's CHECK constraint. All three
-- are fixed here. The public Edge Function's own SUPPORTED_LOCALES list is a
-- separate, non-SQL gate (supabase/functions/kb/index.ts) and must be
-- redeployed alongside this migration for pt requests to actually reach it.
-- =============================================================================

create or replace function kb_effective_locale(p_locale text)
returns text
language sql
immutable
as $$
  select case when p_locale in ('ru','en','es','de','pt') then p_locale else 'en' end;
$$;

create or replace function kb_regconfig(p_locale text)
returns regconfig
language sql
immutable
as $$
  select case p_locale
    when 'ru' then 'russian'::regconfig
    when 'es' then 'spanish'::regconfig
    when 'de' then 'german'::regconfig
    when 'pt' then 'portuguese'::regconfig
    else 'english'::regconfig
  end;
$$;

alter table profiles drop constraint if exists profiles_default_locale_check;
alter table profiles add constraint profiles_default_locale_check
  check (default_locale in ('ru', 'en', 'es', 'de', 'pt'));
