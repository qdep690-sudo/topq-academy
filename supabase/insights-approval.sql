-- =====================================================================
-- TopQ Academy - research figures: approval safeguard for public.insights
-- PROPOSED - NOT YET APPLIED. Run it in the Supabase SQL editor.
-- =====================================================================
-- Why: the homepage and /aiimpact show rows from public.insights in place of
-- the reviewed figures in src/data/insights.ts. Until now any row was public
-- the moment it was inserted, with no source and no review.
--
-- After this script:
--   * every row needs a https source link, and approved rows must have
--     been approved by someone at a recorded time (check constraints);
--   * the public site (anon / authenticated keys) can read ONLY approved rows;
--   * new rows start unapproved, so nothing appears until someone approves it.
-- The website also re-checks every row (src/data/insights.ts approvedInsight)
-- and ignores any row that is not approved or fails validation, so this is a
-- second, independent layer.
--
-- Approving a row (after checking the figure against its source):
--   update public.insights
--      set approved = true, approved_by = 'name of reviewer', approved_at = now()
--    where id = '...';
--
-- The table was empty on 27 Nov 2026, so no existing content is affected.
-- Safe to run more than once.
-- =====================================================================

alter table public.insights
  add column if not exists source_url  text,
  add column if not exists approved    boolean not null default false,
  add column if not exists approved_by text,
  add column if not exists approved_at timestamptz;

-- Every row must cite its source over https.
alter table public.insights drop constraint if exists insights_source_url_https;
alter table public.insights
  add constraint insights_source_url_https
  check (source_url is not null and source_url ~ '^https://[^\s]+$') not valid;

-- An approved row must record who approved it and when.
alter table public.insights drop constraint if exists insights_approval_recorded;
alter table public.insights
  add constraint insights_approval_recorded
  check (not approved or (approved_by is not null and length(trim(approved_by)) > 0 and approved_at is not null));

-- Validate the source constraint against existing rows (none on 27 Nov 2026).
-- If this fails, existing rows lack a source: add one or delete them, then re-run.
alter table public.insights validate constraint insights_source_url_https;

-- Public read access: approved rows only.
drop policy if exists "Allow public read access to insights" on public.insights;
drop policy if exists "Public read access to approved insights" on public.insights;
create policy "Public read access to approved insights"
on public.insights for select to anon, authenticated
using (approved = true);

-- (Inserts / updates stay restricted to the dashboard and service role:
-- there are no insert/update policies for anon or authenticated.)
