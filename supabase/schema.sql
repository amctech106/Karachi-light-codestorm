-- Bijli Buddy schema for areas, reminders, appliances, and bill estimates

-- Required for gen_random_uuid()
create extension if not exists pgcrypto;

-- Karachi load-shedding areas and daily outage schedules
create table if not exists public.areas (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  name_ur text not null,
  zone text not null,
  zone_ur text not null,
  feeder_code text not null,
  category text not null default 'medium', -- 'exempt' | 'low' | 'medium' | 'high'
  schedule jsonb not null default '[]'::jsonb, -- [{ "start": "08:00", "end": "10:00", "label": "Morning" }]
  updated_at timestamptz not null default now()
);

-- User-configured outage alert reminders
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  area_id uuid not null references public.areas(id) on delete cascade,
  minutes_before integer not null default 15 check (minutes_before in (10, 15, 30, 60)),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- User home appliances used for bill calculation
create table if not exists public.appliances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'other', -- 'cooling' | 'lighting' | 'kitchen' | 'laundry' | 'electronics' | 'other'
  watts integer not null check (watts > 0),
  quantity integer not null default 1 check (quantity > 0),
  hours_per_day numeric(4,2) not null default 4 check (hours_per_day >= 0 and hours_per_day <= 24),
  created_at timestamptz not null default now()
);

-- Saved monthly bill snapshots and Gemini AI scan summaries
create table if not exists public.bill_estimates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month_label text not null,
  total_units numeric(10,2) not null default 0,
  estimated_bill numeric(12,2) not null default 0,
  source text not null default 'calculator' check (source in ('calculator', 'gemini_scan')),
  ai_summary text,
  created_at timestamptz not null default now()
);

-- Row Level Security policies restricting user data to auth.uid()

alter table public.areas enable row level security;
alter table public.reminders enable row level security;
alter table public.appliances enable row level security;
alter table public.bill_estimates enable row level security;

-- Allow public read access to Karachi area schedules
drop policy if exists "Areas are publicly readable" on public.areas;
create policy "Areas are publicly readable"
  on public.areas for select
  using (true);

-- Restrict reminder read/write access to the owning user
drop policy if exists "Users read own reminders" on public.reminders;
create policy "Users read own reminders"
  on public.reminders for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own reminders" on public.reminders;
create policy "Users insert own reminders"
  on public.reminders for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own reminders" on public.reminders;
create policy "Users update own reminders"
  on public.reminders for update
  using (auth.uid() = user_id);

drop policy if exists "Users delete own reminders" on public.reminders;
create policy "Users delete own reminders"
  on public.reminders for delete
  using (auth.uid() = user_id);

-- Restrict appliance read/write access to the owning user
drop policy if exists "Users read own appliances" on public.appliances;
create policy "Users read own appliances"
  on public.appliances for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own appliances" on public.appliances;
create policy "Users insert own appliances"
  on public.appliances for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own appliances" on public.appliances;
create policy "Users update own appliances"
  on public.appliances for update
  using (auth.uid() = user_id);

drop policy if exists "Users delete own appliances" on public.appliances;
create policy "Users delete own appliances"
  on public.appliances for delete
  using (auth.uid() = user_id);

-- Restrict bill estimate read/delete access to the owning user
drop policy if exists "Users read own bill_estimates" on public.bill_estimates;
create policy "Users read own bill_estimates"
  on public.bill_estimates for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own bill_estimates" on public.bill_estimates;
create policy "Users insert own bill_estimates"
  on public.bill_estimates for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own bill_estimates" on public.bill_estimates;
create policy "Users delete own bill_estimates"
  on public.bill_estimates for delete
  using (auth.uid() = user_id);

-- Seed initial Karachi load-shedding area records

insert into public.areas (name, name_ur, zone, zone_ur, feeder_code, category, schedule)
values
  (
    'Clifton Block 5',
    'کلفٹن بلاک 5',
    'South',
    'جنوبی کراچی',
    'KE-CLF-05',
    'exempt',
    '[]'::jsonb
  ),
  (
    'DHA Phase 6',
    'ڈی ایچ اے فیز 6',
    'South',
    'جنوبی کراچی',
    'KE-DHA-06',
    'exempt',
    '[]'::jsonb
  ),
  (
    'Gulshan-e-Iqbal Block 13D',
    'گلشنِ اقبال بلاک 13D',
    'East',
    'مشرقی کراچی',
    'KE-GLI-13D',
    'low',
    '[{"start":"08:00","end":"09:30","label":"Morning"},{"start":"17:00","end":"18:30","label":"Evening"}]'::jsonb
  ),
  (
    'PECHS Block 2',
    'پی ای سی ایچ ایس بلاک 2',
    'East',
    'مشرقی کراچی',
    'KE-PEC-02',
    'low',
    '[{"start":"10:00","end":"11:30","label":"Midday"},{"start":"20:00","end":"21:30","label":"Night"}]'::jsonb
  ),
  (
    'North Nazimabad Block H',
    'نارتھ ناظم آباد بلاک H',
    'Central',
    'وسطی کراچی',
    'KE-NNZ-H1',
    'medium',
    '[{"start":"07:00","end":"09:00","label":"Morning"},{"start":"14:00","end":"16:00","label":"Afternoon"},{"start":"22:00","end":"23:30","label":"Night"}]'::jsonb
  ),
  (
    'Gulistan-e-Johar Block 15',
    'گلستانِ جوہر بلاک 15',
    'East',
    'مشرقی کراچی',
    'KE-GEJ-15',
    'medium',
    '[{"start":"06:00","end":"08:00","label":"Morning"},{"start":"13:00","end":"15:00","label":"Afternoon"},{"start":"19:30","end":"21:30","label":"Evening"}]'::jsonb
  ),
  (
    'Bahadurabad',
    'بہادرآباد',
    'East',
    'مشرقی کراچی',
    'KE-BHD-04',
    'low',
    '[{"start":"09:00","end":"10:30","label":"Morning"},{"start":"18:00","end":"19:30","label":"Evening"}]'::jsonb
  ),
  (
    'Korangi No. 4',
    'کورنگی نمبر 4',
    'Korangi',
    'کورنگی',
    'KE-KRG-04',
    'high',
    '[{"start":"05:30","end":"08:00","label":"Morning"},{"start":"11:30","end":"14:00","label":"Midday"},{"start":"17:00","end":"19:30","label":"Evening"},{"start":"22:30","end":"00:30","label":"Night"}]'::jsonb
  ),
  (
    'Malir Cantt / Model Colony',
    'ملیر کینٹ / ماڈل کالونی',
    'Malir',
    'ملیر',
    'KE-MLR-09',
    'medium',
    '[{"start":"08:30","end":"10:30","label":"Morning"},{"start":"15:00","end":"17:00","label":"Afternoon"},{"start":"21:00","end":"22:30","label":"Night"}]'::jsonb
  ),
  (
    'Saddar / Empress Market',
    'صدر / ایمپریس مارکیٹ',
    'South',
    'جنوبی کراچی',
    'KE-SDR-02',
    'low',
    '[{"start":"12:00","end":"13:30","label":"Afternoon"},{"start":"23:00","end":"00:30","label":"Night"}]'::jsonb
  )
on conflict (name) do nothing;
