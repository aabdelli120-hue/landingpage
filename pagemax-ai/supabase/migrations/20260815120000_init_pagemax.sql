-- PageMax AI foundation schema
-- Roles, workspaces, credits, billing, products, generations, AI settings, RLS

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to postgres, service_role;

create extension if not exists "pgcrypto" with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('user', 'admin');
create type public.member_role as enum ('owner', 'admin', 'member');
create type public.app_locale as enum ('ar', 'fr', 'en');
create type public.generation_status as enum (
  'queued',
  'processing',
  'rendering',
  'completed',
  'failed',
  'refunded'
);
create type public.credit_transaction_type as enum (
  'purchase',
  'subscription_bonus',
  'generation',
  'refund',
  'admin_adjustment',
  'expiration',
  'bonus',
  'trial'
);
create type public.subscription_status as enum (
  'active',
  'pending',
  'cancelled',
  'expired',
  'past_due'
);
create type public.payment_status as enum (
  'pending',
  'paid',
  'failed',
  'cancelled',
  'refunded'
);

-- ---------------------------------------------------------------------------
-- Core identity
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role public.user_role not null default 'user',
  preferred_locale public.app_locale not null default 'ar',
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  business_type text,
  store_url text,
  wilaya text,
  product_types text,
  preferred_locale public.app_locale not null default 'ar',
  phone text,
  whatsapp text,
  facebook_url text,
  instagram_url text,
  logo_path text,
  delivery_info text,
  payment_methods text,
  return_policy text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.member_role not null default 'owner',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index workspace_members_user_idx on public.workspace_members (user_id);
create index workspaces_owner_idx on public.workspaces (owner_id);

-- ---------------------------------------------------------------------------
-- Credits
-- ---------------------------------------------------------------------------
create table public.credit_balances (
  workspace_id uuid primary key references public.workspaces (id) on delete cascade,
  available integer not null default 0 check (available >= 0),
  reserved integer not null default 0 check (reserved >= 0),
  lifetime_earned integer not null default 0,
  lifetime_spent integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  type public.credit_transaction_type not null,
  amount integer not null,
  balance_after integer not null,
  reference_type text,
  reference_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create unique index credit_tx_idempotency
  on public.credit_transactions (workspace_id, type, reference_type, reference_id)
  where reference_id is not null;

create index credit_tx_workspace_created_idx
  on public.credit_transactions (workspace_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Billing
-- ---------------------------------------------------------------------------
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_fr text,
  name_en text,
  price_dzd integer not null check (price_dzd >= 0),
  stars integer not null check (stars >= 0),
  bonus_stars integer not null default 0 check (bonus_stars >= 0),
  features jsonb not null default '[]'::jsonb,
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.star_packages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text,
  price_dzd integer not null check (price_dzd >= 0),
  stars integer not null check (stars > 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  plan_id uuid not null references public.plans (id),
  status public.subscription_status not null default 'pending',
  starts_at timestamptz,
  renews_at timestamptz,
  cancelled_at timestamptz,
  provider text not null default 'chargily',
  provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_workspace_idx on public.subscriptions (workspace_id, created_at desc);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  plan_id uuid references public.plans (id),
  star_package_id uuid references public.star_packages (id),
  subscription_id uuid references public.subscriptions (id),
  provider text not null,
  provider_checkout_id text unique,
  amount_dzd integer not null check (amount_dzd >= 0),
  currency text not null default 'dzd',
  status public.payment_status not null default 'pending',
  purpose text not null,
  stars_to_grant integer,
  idempotency_key text unique,
  metadata jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index payments_workspace_idx on public.payments (workspace_id, created_at desc);

create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  payment_id uuid references public.payments (id),
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

-- ---------------------------------------------------------------------------
-- Products & pages
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  category text,
  description text,
  main_benefits text,
  price numeric(12, 2),
  currency text default 'DA',
  old_price numeric(12, 2),
  discount text,
  offer text,
  cta text,
  target_audience text,
  problems_solved text,
  features text,
  materials text,
  colors text,
  sizes text,
  warranty text,
  delivery_info text,
  payment_method text,
  phone text,
  whatsapp text,
  facebook_url text,
  instagram_url text,
  store_url text,
  customer_objections text,
  tone_of_voice text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_workspace_idx on public.products (workspace_id, created_at desc);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  mime_type text not null,
  width integer,
  height integer,
  size_bytes integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text,
  description_ar text,
  category text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.ai_tools (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text,
  cost_stars integer not null check (cost_stars >= 0),
  active boolean not null default true,
  provider text not null default 'openai',
  model text,
  system_prompt text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_settings (
  id integer primary key default 1 check (id = 1),
  system_prompt text not null,
  landing_page_prompt text not null,
  copywriting_rules text,
  design_rules text,
  forbidden_claims text,
  default_cta text not null default 'اطلب الآن',
  default_language text not null default 'ar',
  model text not null default 'gpt-4.1-mini',
  temperature numeric(3, 2) not null default 0.4,
  max_tokens integer not null default 4000,
  updated_at timestamptz not null default now()
);

create table public.landing_pages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  title text not null,
  current_version_id uuid,
  template_slug text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index landing_pages_workspace_idx on public.landing_pages (workspace_id, created_at desc);

create table public.landing_page_versions (
  id uuid primary key default gen_random_uuid(),
  landing_page_id uuid not null references public.landing_pages (id) on delete cascade,
  version_number integer not null,
  generation_id uuid,
  json_content jsonb,
  jpeg_path text,
  thumbnail_path text,
  width integer default 1080,
  height integer default 5000,
  created_at timestamptz not null default now(),
  unique (landing_page_id, version_number)
);

alter table public.landing_pages
  add constraint landing_pages_current_version_fk
  foreign key (current_version_id)
  references public.landing_page_versions (id)
  on delete set null;

create table public.generations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  product_id uuid references public.products (id),
  landing_page_id uuid references public.landing_pages (id),
  version_id uuid references public.landing_page_versions (id),
  tool_slug text not null default 'landing_page',
  status public.generation_status not null default 'queued',
  stars_reserved integer not null default 0,
  stars_consumed integer not null default 0,
  input_payload jsonb not null default '{}'::jsonb,
  output_json jsonb,
  error_message text,
  template_slug text,
  started_at timestamptz,
  completed_at timestamptz,
  duration_ms integer,
  created_at timestamptz not null default now()
);

create index generations_workspace_idx on public.generations (workspace_id, created_at desc);
create index generations_status_idx on public.generations (status);

create table public.email_deliveries (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  generation_id uuid references public.generations (id),
  to_email text not null,
  status text not null default 'queued',
  provider_id text,
  error_message text,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text,
  type text not null,
  read_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);

create table public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles (id),
  action text not null,
  target_type text,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id),
  workspace_id uuid references public.workspaces (id),
  event_name text not null,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index analytics_events_name_idx on public.analytics_events (event_name, created_at desc);

-- ---------------------------------------------------------------------------
-- Updated at helper
-- ---------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger workspaces_updated_at before update on public.workspaces
  for each row execute function private.set_updated_at();
create trigger products_updated_at before update on public.products
  for each row execute function private.set_updated_at();
create trigger plans_updated_at before update on public.plans
  for each row execute function private.set_updated_at();
create trigger landing_pages_updated_at before update on public.landing_pages
  for each row execute function private.set_updated_at();
create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function private.set_updated_at();
create trigger ai_tools_updated_at before update on public.ai_tools
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- New user profile
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  bootstrap jsonb;
  is_bootstrap boolean := false;
begin
  select value into bootstrap
  from public.app_settings
  where key = 'admin_bootstrap_emails';

  if bootstrap is not null
     and new.email is not null
     and bootstrap @> to_jsonb(new.email) then
    is_bootstrap := true;
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    case when is_bootstrap then 'admin'::public.user_role else 'user'::public.user_role end
  );

  insert into public.analytics_events (user_id, event_name, properties)
  values (
    new.id,
    'signup',
    jsonb_build_object(
      'provider', coalesce(new.raw_app_meta_data ->> 'provider', 'email')
    )
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
