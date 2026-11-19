-- =====================================================================
-- TopQ Academy - PROPOSED row-level security hardening (NOT YET APPLIED)
-- =====================================================================
-- Problem with the current policies in schema.sql:
--   * leads, guidance_requests, course_enrollments and user_registrations
--     are readable by ANYONE holding the public anon key (it ships in the
--     website's JavaScript), exposing names, emails and phone numbers.
--   * user_registrations can be UPDATED by anyone, so any visitor could
--     set role = 'admin' on a row and get into the admin console.
--
-- What this keeps working:
--   * Public form submissions (leads, guidance, enrollments, newsletter).
--   * Public insights feed.
--   * Students: first-login profile row, reading their own role and their
--     own enrollments on /dashboard.
--   * Admins (role = 'admin' in user_registrations): read everything in
--     /admin.
--
-- HOW TO APPLY
--   1. FIRST make sure your admin account is an admin in the database,
--      otherwise you will lock yourself out of /admin:
--        select id, email, role from public.user_registrations where role = 'admin';
--      If it is missing:
--        update public.user_registrations set role = 'admin' where email = '<your-admin-email>';
--   2. Back up / note your current policies (Supabase > Authentication > Policies).
--   3. Run this file in the Supabase SQL editor.
--   4. Test: submit each form logged out; log in as a student and open
--      /dashboard; log in as admin and open /admin.
-- =====================================================================

-- Helper: is the signed-in user an admin? (security definer avoids RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_registrations
    where id = auth.uid() and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- leads: anyone can submit, only admins can read ----------
drop policy if exists "Allow authenticated users to read leads" on public.leads;
create policy "Admins read leads"
on public.leads for select to authenticated
using (public.is_admin());

-- ---------- guidance_requests: anyone can submit, only admins can read ----------
drop policy if exists "Allow authenticated users to read guidance requests" on public.guidance_requests;
create policy "Admins read guidance requests"
on public.guidance_requests for select to authenticated
using (public.is_admin());

-- ---------- course_enrollments: anyone can submit; students read their own; admins read all ----------
drop policy if exists "Allow public read course enrollments" on public.course_enrollments;
create policy "Students read own enrollments, admins read all"
on public.course_enrollments for select to authenticated
using (
  public.is_admin()
  or user_id = auth.uid()
  or lower(user_email) = lower(auth.jwt() ->> 'email')
);

-- ---------- user_registrations ----------
-- Insert: only your own row, and only as a student.
drop policy if exists "Allow public registration insert" on public.user_registrations;
create policy "Users create own student row"
on public.user_registrations for insert to authenticated
with check (id = auth.uid() and role = 'student');

-- Update: no client-side updates at all (the app never updates this table).
-- Promote admins from the Supabase dashboard / SQL editor only.
drop policy if exists "Allow user profile updates" on public.user_registrations;

-- Read: your own row; admins read all.
drop policy if exists "Allow user read" on public.user_registrations;
create policy "Users read own row, admins read all"
on public.user_registrations for select to authenticated
using (id = auth.uid() or public.is_admin());

-- newsletter_subscribers and insights are unchanged
-- (insert-only for newsletter; public read for insights).
