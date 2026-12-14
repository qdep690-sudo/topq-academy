-- ==============================================================================
-- TOPq Academy - Weekend AI Masterclass Lead Tracking Migration
-- Run this in your Supabase Dashboard: SQL Editor -> New Query -> Run
--
-- Extends `public.leads` safely (idempotent) so Weekend AI Masterclass
-- enquiries are identified via `enquiry_type = 'weekend_masterclass'` while
-- preserving all existing forms, RLS policies, and Admin Console tables.
-- ==============================================================================

-- Create `public.leads` if it doesn't exist yet, and ensure every expected column exists
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text not null,
  course text,
  experience text default 'beginner',
  enquiry_type text not null default 'course_enquiry',
  created_at timestamptz not null default now()
);

alter table public.leads add column if not exists name text;
alter table public.leads add column if not exists email text;
alter table public.leads add column if not exists phone text;
alter table public.leads add column if not exists course text;
alter table public.leads add column if not exists experience text default 'beginner';
alter table public.leads add column if not exists enquiry_type text not null default 'course_enquiry';
alter table public.leads add column if not exists created_at timestamptz not null default now();

-- Ensure optional columns allow NULL
alter table public.leads alter column email drop not null;
alter table public.leads alter column course drop not null;
alter table public.leads alter column experience drop not null;

-- Clean up any earlier email-based masterclass unique index (email is optional)
drop index if exists public.idx_leads_masterclass_unique_email;

create index if not exists idx_leads_enquiry_type on public.leads (enquiry_type, created_at desc);

create unique index if not exists idx_leads_masterclass_unique_phone
on public.leads (phone, enquiry_type)
where enquiry_type = 'weekend_masterclass';

-- Ensure anonymous and signed-in visitors can insert leads
alter table public.leads enable row level security;
drop policy if exists "Allow public lead submissions" on public.leads;
create policy "Allow public lead submissions"
on public.leads for insert to anon, authenticated
with check (true);

-- Refresh PostgREST schema cache immediately so new columns work right away
notify pgrst, 'reload schema';
