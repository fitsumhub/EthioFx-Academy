-- ============================================================
-- EthioForex Academy — Initial Database Schema
-- Run this in Supabase: Dashboard → SQL Editor → New Query → Paste → Run
-- ============================================================

-- ── ENUMS ──────────────────────────────────────────────────
create type public.resource_type as enum ('pdf', 'video', 'note');
create type public.payment_method as enum ('telebirr', 'cbe', 'chapa', 'stripe', 'other');
create type public.payment_status as enum ('pending', 'approved', 'rejected');

-- ── PROFILES ───────────────────────────────────────────────
-- Auto-created for every user that signs up
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  xp           integer not null default 0,
  level        integer not null default 1,
  streak_days  integer not null default 0,
  is_premium   boolean not null default false,
  premium_until timestamptz,
  last_active_date date,
  language     text not null default 'en',
  role         text not null default 'user',  -- 'user' | 'admin'
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── MODULES ────────────────────────────────────────────────
create table public.modules (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  title_am     text,
  description  text,
  description_am text,
  slug         text unique not null,
  order_index  integer not null default 0,
  is_premium   boolean not null default false,
  color        text,
  icon         text,
  created_at   timestamptz not null default now()
);

-- ── LESSONS ────────────────────────────────────────────────
create table public.lessons (
  id           uuid primary key default gen_random_uuid(),
  module_id    uuid not null references public.modules(id) on delete cascade,
  title        text not null,
  title_am     text,
  content      text not null,
  content_am   text,
  slug         text unique not null,
  order_index  integer not null default 0,
  duration_min integer not null default 5,
  xp_reward    integer not null default 10,
  is_premium   boolean not null default false,
  tips         text[],
  warnings     text[],
  created_at   timestamptz not null default now()
);

-- ── LESSON PROGRESS ────────────────────────────────────────
create table public.lesson_progress (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  lesson_id    uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- ── SIGNALS ────────────────────────────────────────────────
create table public.signals (
  id           uuid primary key default gen_random_uuid(),
  pair         text not null,
  direction    text not null check (direction in ('BUY','SELL')),
  entry_price  numeric,
  take_profit  numeric,
  stop_loss    numeric,
  notes        text,
  is_premium   boolean not null default false,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ── LIBRARY RESOURCES (PDFs, Videos, Notes) ────────────────
create table public.library_resources (
  id             uuid primary key default gen_random_uuid(),
  type           public.resource_type not null,
  title          text not null,
  title_am       text,
  description    text,
  description_am text,
  file_url       text,
  file_path      text,           -- Supabase storage path (for signed URLs)
  file_size_bytes bigint,
  mime_type      text,
  thumbnail_url  text,
  thumbnail_path text,
  is_premium     boolean not null default false,
  uploaded_by    uuid references auth.users(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ── PAYMENTS ───────────────────────────────────────────────
create table public.payments (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  plan            text not null default 'lifetime',
  amount_etb      numeric not null default 1000,
  method          public.payment_method not null,
  status          public.payment_status not null default 'pending',
  transaction_ref text,
  proof_url       text,           -- storage path for screenshot
  notes           text,
  reviewed_by     uuid references auth.users(id),
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now()
);

-- Auto-grant VIP on payment approval
create or replace function public.handle_payment_approved()
returns trigger language plpgsql security definer
as $$
begin
  if new.status = 'approved' and old.status != 'approved' then
    update public.profiles
    set is_premium = true, updated_at = now()
    where id = new.user_id;
  end if;
  return new;
end;
$$;

create trigger on_payment_approved
  after update on public.payments
  for each row execute procedure public.handle_payment_approved();

-- ── CERTIFICATES ───────────────────────────────────────────
create table public.certificates (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  module_id    uuid references public.modules(id),
  title        text not null,
  issued_at    timestamptz not null default now(),
  unique (user_id, module_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles          enable row level security;
alter table public.modules           enable row level security;
alter table public.lessons           enable row level security;
alter table public.lesson_progress   enable row level security;
alter table public.signals           enable row level security;
alter table public.library_resources enable row level security;
alter table public.payments          enable row level security;
alter table public.certificates      enable row level security;

-- PROFILES: users see their own profile, admins see all
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- MODULES: everyone can read free modules, only premium users see premium
create policy "Anyone can view free modules"
  on public.modules for select
  using (is_premium = false or exists (
    select 1 from public.profiles where id = auth.uid() and (is_premium = true or role = 'admin')
  ));

-- LESSONS: same rule as modules
create policy "Anyone can view free lessons"
  on public.lessons for select
  using (is_premium = false or exists (
    select 1 from public.profiles where id = auth.uid() and (is_premium = true or role = 'admin')
  ));

-- LESSON PROGRESS: users manage their own progress
create policy "Users manage own progress"
  on public.lesson_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- SIGNALS: free signals visible to all, premium to VIP only
create policy "Anyone can view free signals"
  on public.signals for select
  using (is_premium = false or exists (
    select 1 from public.profiles where id = auth.uid() and (is_premium = true or role = 'admin')
  ));

-- LIBRARY: same as signals
create policy "Anyone can view free library resources"
  on public.library_resources for select
  using (is_premium = false or exists (
    select 1 from public.profiles where id = auth.uid() and (is_premium = true or role = 'admin')
  ));

create policy "Admins can insert library resources"
  on public.library_resources for insert
  with check (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Admins can delete library resources"
  on public.library_resources for delete
  using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

-- PAYMENTS: users see their own, admins see all
create policy "Users can view own payments"
  on public.payments for select
  using (auth.uid() = user_id or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Users can insert own payment"
  on public.payments for insert
  with check (auth.uid() = user_id);

create policy "Admins can update payments"
  on public.payments for update
  using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

-- CERTIFICATES
create policy "Users can view own certificates"
  on public.certificates for select
  using (auth.uid() = user_id);

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
-- Run these separately in Supabase: Storage → New bucket

-- 1. library bucket (private — PDFs and videos)
insert into storage.buckets (id, name, public) values ('library', 'library', false);

-- 2. payment-proofs bucket (private)
insert into storage.buckets (id, name, public) values ('payment-proofs', 'payment-proofs', false);

-- Storage policy: authenticated users can read from library if they have access
create policy "Authenticated users can read library files"
  on storage.objects for select
  using (bucket_id = 'library' and auth.role() = 'authenticated');

create policy "Admins can upload to library"
  on storage.objects for insert
  with check (bucket_id = 'library' and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Users can upload payment proofs"
  on storage.objects for insert
  with check (bucket_id = 'payment-proofs' and auth.role() = 'authenticated');

-- ============================================================
-- SAMPLE DATA (optional — delete if you want to start fresh)
-- ============================================================
insert into public.modules (title, title_am, description, slug, order_index, is_premium, color, icon) values
  ('Forex Fundamentals', 'ፎሬክስ መሰረታዊ ነገሮች', 'Master the basics of the Forex market.', 'forex-fundamentals', 1, false, '#2563EB', '📈'),
  ('Technical Analysis', 'ቴክኒካዊ ትንተና', 'Read charts and identify patterns.', 'technical-analysis', 2, false, '#8B5CF6', '📊'),
  ('Risk Management', 'ሪስክ አስተዳደር', 'Protect your capital with proven strategies.', 'risk-management', 3, false, '#10B981', '🛡️'),
  ('Advanced Strategies', 'የላቀ ስትራቴጂዎች', 'Pro-level ICT & price action strategies.', 'advanced-strategies', 4, true, '#F59E0B', '🏆');

insert into public.signals (pair, direction, entry_price, take_profit, stop_loss, notes, is_premium, is_active) values
  ('EUR/USD', 'BUY', 1.0845, 1.0920, 1.0790, 'Bullish breakout above key resistance. Strong momentum.', false, true),
  ('GBP/USD', 'SELL', 1.2650, 1.2560, 1.2710, 'Head and shoulders on 4H. Look for neckline confirmation.', false, true),
  ('XAU/USD', 'BUY', 2310.00, 2345.00, 2290.00, 'Gold safe-haven demand. Institutional order block support.', true, true);
