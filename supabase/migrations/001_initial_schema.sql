create extension if not exists "pgcrypto";

create table if not exists public.search_campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  city text not null,
  state text not null,
  radius integer not null default 10,
  max_results integer not null default 20,
  status text not null default 'draft',
  filters jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid references public.search_campaigns(id) on delete set null,
  place_id text not null,
  business_name text not null,
  category text,
  formatted_address text,
  phone text,
  website text,
  google_maps_url text,
  rating numeric,
  user_rating_count integer,
  business_status text,
  has_website boolean not null default false,
  has_phone boolean not null default false,
  has_instagram boolean not null default false,
  opportunity_score integer not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, place_id)
);

create table if not exists public.lead_enrichments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  title text,
  meta_description text,
  social_links jsonb default '{}'::jsonb,
  ai_diagnosis text,
  raw_summary jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(user_id, lead_id)
);

create table if not exists public.generated_sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  slug text not null unique,
  headline text not null,
  subheadline text not null,
  theme_json jsonb not null default '{}'::jsonb,
  sections_json jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_description text,
  whatsapp_message text not null,
  preview_url text,
  status text not null default 'published',
  created_at timestamptz not null default now()
);

create table if not exists public.agency_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  agency_name text,
  logo_url text,
  commercial_whatsapp text,
  base_domain text,
  ai_model_preference text default 'openai',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.execution_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  function_name text not null,
  status text not null,
  input jsonb default '{}'::jsonb,
  output jsonb default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default now()
);

alter table public.search_campaigns enable row level security;
alter table public.leads enable row level security;
alter table public.lead_enrichments enable row level security;
alter table public.generated_sites enable row level security;
alter table public.agency_settings enable row level security;
alter table public.execution_logs enable row level security;

create policy "users manage own campaigns" on public.search_campaigns for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own leads" on public.leads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own enrichments" on public.lead_enrichments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own sites" on public.generated_sites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "public can read generated previews" on public.generated_sites for select using (status = 'published');
create policy "users manage own settings" on public.agency_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users read own logs" on public.execution_logs for select using (auth.uid() = user_id);
create policy "users insert own logs" on public.execution_logs for insert with check (auth.uid() = user_id or auth.uid() is null);
