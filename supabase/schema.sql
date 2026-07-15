create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('candidate', 'recruiter', 'admin')),
  full_name text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  file_name text not null,
  file_path text not null unique,
  file_type text not null,
  file_size bigint not null default 0,
  parsing_status text not null default 'pending',
  uploaded_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.candidate_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  headline text,
  location text,
  bio text,
  years_experience integer not null default 0,
  skills text[] not null default '{}'::text[],
  latest_resume_id uuid references public.resumes (id) on delete set null,
  profile_completion integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.recruiter_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  company_name text,
  company_size text,
  industry text,
  website text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  recruiter_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  category text,
  description text not null,
  location text,
  employment_type text,
  salary_min integer,
  salary_max integer,
  status text not null default 'active',
  skills text[] not null default '{}'::text[],
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  candidate_id uuid not null references public.users (id) on delete cascade,
  resume_id uuid references public.resumes (id) on delete set null,
  status text not null default 'submitted',
  applied_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (job_id, candidate_id)
);

create table if not exists public.resume_parsing_results (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null unique references public.resumes (id) on delete cascade,
  raw_text text,
  summary text,
  skills text[] not null default '{}'::text[],
  education jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  certifications jsonb not null default '[]'::jsonb,
  suggestions jsonb not null default '[]'::jsonb,
  parsing_confidence numeric(5, 2) not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.match_results (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  candidate_id uuid not null references public.users (id) on delete cascade,
  score integer not null default 0,
  reason_summary text,
  matched_skills text[] not null default '{}'::text[],
  model_version text not null default 'automation-rules-v1',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (job_id, candidate_id)
);

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

drop trigger if exists set_candidate_profiles_updated_at on public.candidate_profiles;
create trigger set_candidate_profiles_updated_at
before update on public.candidate_profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_recruiter_profiles_updated_at on public.recruiter_profiles;
create trigger set_recruiter_profiles_updated_at
before update on public.recruiter_profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_jobs_updated_at on public.jobs;
create trigger set_jobs_updated_at
before update on public.jobs
for each row execute function public.set_updated_at();

drop trigger if exists set_resumes_updated_at on public.resumes;
create trigger set_resumes_updated_at
before update on public.resumes
for each row execute function public.set_updated_at();

drop trigger if exists set_applications_updated_at on public.applications;
create trigger set_applications_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

drop trigger if exists set_match_results_updated_at on public.match_results;
create trigger set_match_results_updated_at
before update on public.match_results
for each row execute function public.set_updated_at();

alter table public.users enable row level security;
alter table public.resumes enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.recruiter_profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.resume_parsing_results enable row level security;
alter table public.match_results enable row level security;

drop policy if exists "users_select_policy" on public.users;
create policy "users_select_policy"
on public.users
for select
using (
  auth.uid() = id
  or exists (
    select 1
    from public.users viewer
    where viewer.id = auth.uid()
      and viewer.role = 'recruiter'
  )
);

drop policy if exists "users_insert_policy" on public.users;
create policy "users_insert_policy"
on public.users
for insert
with check (auth.uid() = id);

drop policy if exists "users_update_policy" on public.users;
create policy "users_update_policy"
on public.users
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "candidate_profiles_select_policy" on public.candidate_profiles;
create policy "candidate_profiles_select_policy"
on public.candidate_profiles
for select
using (
  auth.uid() = user_id
  or exists (
    select 1
    from public.users viewer
    where viewer.id = auth.uid()
      and viewer.role = 'recruiter'
  )
);

drop policy if exists "candidate_profiles_insert_policy" on public.candidate_profiles;
create policy "candidate_profiles_insert_policy"
on public.candidate_profiles
for insert
with check (auth.uid() = user_id);

drop policy if exists "candidate_profiles_update_policy" on public.candidate_profiles;
create policy "candidate_profiles_update_policy"
on public.candidate_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "recruiter_profiles_public_select_policy" on public.recruiter_profiles;
create policy "recruiter_profiles_public_select_policy"
on public.recruiter_profiles
for select
using (true);

drop policy if exists "recruiter_profiles_insert_policy" on public.recruiter_profiles;
create policy "recruiter_profiles_insert_policy"
on public.recruiter_profiles
for insert
with check (auth.uid() = user_id);

drop policy if exists "recruiter_profiles_update_policy" on public.recruiter_profiles;
create policy "recruiter_profiles_update_policy"
on public.recruiter_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "jobs_select_policy" on public.jobs;
create policy "jobs_select_policy"
on public.jobs
for select
using (status = 'active' or recruiter_id = auth.uid());

drop policy if exists "jobs_insert_policy" on public.jobs;
create policy "jobs_insert_policy"
on public.jobs
for insert
with check (recruiter_id = auth.uid());

drop policy if exists "jobs_update_policy" on public.jobs;
create policy "jobs_update_policy"
on public.jobs
for update
using (recruiter_id = auth.uid())
with check (recruiter_id = auth.uid());

drop policy if exists "resumes_select_policy" on public.resumes;
create policy "resumes_select_policy"
on public.resumes
for select
using (user_id = auth.uid());

drop policy if exists "resumes_insert_policy" on public.resumes;
create policy "resumes_insert_policy"
on public.resumes
for insert
with check (user_id = auth.uid());

drop policy if exists "resumes_update_policy" on public.resumes;
create policy "resumes_update_policy"
on public.resumes
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "resume_results_select_policy" on public.resume_parsing_results;
create policy "resume_results_select_policy"
on public.resume_parsing_results
for select
using (
  exists (
    select 1
    from public.resumes r
    where r.id = resume_id
      and r.user_id = auth.uid()
  )
);

drop policy if exists "resume_results_insert_policy" on public.resume_parsing_results;
create policy "resume_results_insert_policy"
on public.resume_parsing_results
for insert
with check (
  exists (
    select 1
    from public.resumes r
    where r.id = resume_id
      and r.user_id = auth.uid()
  )
);

drop policy if exists "resume_results_update_policy" on public.resume_parsing_results;
create policy "resume_results_update_policy"
on public.resume_parsing_results
for update
using (
  exists (
    select 1
    from public.resumes r
    where r.id = resume_id
      and r.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.resumes r
    where r.id = resume_id
      and r.user_id = auth.uid()
  )
);

drop policy if exists "applications_select_policy" on public.applications;
create policy "applications_select_policy"
on public.applications
for select
using (
  candidate_id = auth.uid()
  or exists (
    select 1
    from public.jobs j
    where j.id = job_id
      and j.recruiter_id = auth.uid()
  )
);

drop policy if exists "applications_insert_policy" on public.applications;
create policy "applications_insert_policy"
on public.applications
for insert
with check (candidate_id = auth.uid());

drop policy if exists "applications_update_policy" on public.applications;
create policy "applications_update_policy"
on public.applications
for update
using (
  candidate_id = auth.uid()
  or exists (
    select 1
    from public.jobs j
    where j.id = job_id
      and j.recruiter_id = auth.uid()
  )
)
with check (
  candidate_id = auth.uid()
  or exists (
    select 1
    from public.jobs j
    where j.id = job_id
      and j.recruiter_id = auth.uid()
  )
);

drop policy if exists "match_results_select_policy" on public.match_results;
create policy "match_results_select_policy"
on public.match_results
for select
using (
  candidate_id = auth.uid()
  or exists (
    select 1
    from public.jobs j
    where j.id = job_id
      and j.recruiter_id = auth.uid()
  )
);

drop policy if exists "match_results_insert_policy" on public.match_results;
create policy "match_results_insert_policy"
on public.match_results
for insert
with check (
  candidate_id = auth.uid()
  or exists (
    select 1
    from public.jobs j
    where j.id = job_id
      and j.recruiter_id = auth.uid()
  )
);

drop policy if exists "match_results_update_policy" on public.match_results;
create policy "match_results_update_policy"
on public.match_results
for update
using (
  candidate_id = auth.uid()
  or exists (
    select 1
    from public.jobs j
    where j.id = job_id
      and j.recruiter_id = auth.uid()
  )
)
with check (
  candidate_id = auth.uid()
  or exists (
    select 1
    from public.jobs j
    where j.id = job_id
      and j.recruiter_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

drop policy if exists "resume_bucket_upload_policy" on storage.objects;
create policy "resume_bucket_upload_policy"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'resumes'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "resume_bucket_select_policy" on storage.objects;
create policy "resume_bucket_select_policy"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'resumes'
  and auth.uid()::text = (storage.foldername(name))[1]
);

alter table if exists public.resume_parsing_results
  add column if not exists predicted_category text,
  add column if not exists category_confidence numeric(5, 4) not null default 0;

create table if not exists public.credit_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  balance integer not null default 0,
  total_purchased integer not null default 0,
  total_spent integer not null default 0,
  trial_credits integer not null default 100,
  trial_claimed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  delta integer not null,
  kind text not null check (kind in ('trial', 'purchase', 'spend', 'refund', 'adjustment')),
  description text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.billing_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  plan_id text not null,
  provider text not null default 'razorpay',
  amount integer not null default 0,
  currency text not null default 'INR',
  credits integer not null default 0,
  status text not null default 'created' check (status in ('created', 'paid', 'failed', 'cancelled')),
  receipt text,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  verified_at timestamptz
);

drop trigger if exists set_credit_wallets_updated_at on public.credit_wallets;
create trigger set_credit_wallets_updated_at
before update on public.credit_wallets
for each row execute function public.set_updated_at();

drop trigger if exists set_billing_orders_updated_at on public.billing_orders;
create trigger set_billing_orders_updated_at
before update on public.billing_orders
for each row execute function public.set_updated_at();

alter table public.credit_wallets enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.billing_orders enable row level security;

drop policy if exists "credit_wallets_select_policy" on public.credit_wallets;
create policy "credit_wallets_select_policy"
on public.credit_wallets
for select
using (user_id = auth.uid());

drop policy if exists "credit_wallets_insert_policy" on public.credit_wallets;
create policy "credit_wallets_insert_policy"
on public.credit_wallets
for insert
with check (user_id = auth.uid());

drop policy if exists "credit_wallets_update_policy" on public.credit_wallets;
create policy "credit_wallets_update_policy"
on public.credit_wallets
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "credit_transactions_select_policy" on public.credit_transactions;
create policy "credit_transactions_select_policy"
on public.credit_transactions
for select
using (user_id = auth.uid());

drop policy if exists "credit_transactions_insert_policy" on public.credit_transactions;
create policy "credit_transactions_insert_policy"
on public.credit_transactions
for insert
with check (user_id = auth.uid());

drop policy if exists "billing_orders_select_policy" on public.billing_orders;
create policy "billing_orders_select_policy"
on public.billing_orders
for select
using (user_id = auth.uid());

drop policy if exists "billing_orders_insert_policy" on public.billing_orders;
create policy "billing_orders_insert_policy"
on public.billing_orders
for insert
with check (user_id = auth.uid());

drop policy if exists "billing_orders_update_policy" on public.billing_orders;
create policy "billing_orders_update_policy"
on public.billing_orders
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());
