-- Access helpers, credit ledger, onboarding, RLS, storage

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function private.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = p_workspace_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin();
$$;

grant usage on schema private to postgres, service_role, authenticated;
grant execute on function private.is_admin() to authenticated, service_role;
grant execute on function private.is_workspace_member(uuid) to authenticated, service_role;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Onboarding
-- ---------------------------------------------------------------------------
create or replace function public.complete_onboarding(
  p_store_name text,
  p_business_type text default null,
  p_store_url text default null,
  p_locale public.app_locale default 'ar',
  p_wilaya text default null,
  p_product_types text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_workspace_id uuid;
  v_trial integer := 100;
begin
  if v_user_id is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if exists (
    select 1 from public.profiles
    where id = v_user_id and onboarded_at is not null
  ) then
    select wm.workspace_id into v_workspace_id
    from public.workspace_members wm
    where wm.user_id = v_user_id
    order by wm.created_at
    limit 1;
    return v_workspace_id;
  end if;

  select coalesce((value #>> '{}')::int, 100)
    into v_trial
  from public.app_settings
  where key = 'trial_stars';

  insert into public.workspaces (
    owner_id, name, business_type, store_url, preferred_locale, wilaya, product_types
  )
  values (
    v_user_id,
    coalesce(nullif(trim(p_store_name), ''), 'متجري'),
    p_business_type,
    p_store_url,
    p_locale,
    p_wilaya,
    p_product_types
  )
  returning id into v_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_workspace_id, v_user_id, 'owner');

  insert into public.credit_balances (
    workspace_id, available, lifetime_earned
  )
  values (v_workspace_id, v_trial, v_trial);

  if v_trial > 0 then
    insert into public.credit_transactions (
      workspace_id, type, amount, balance_after, reference_type, created_by, metadata
    )
    values (
      v_workspace_id,
      'trial',
      v_trial,
      v_trial,
      'onboarding',
      v_user_id,
      jsonb_build_object('reason', 'trial')
    );
  end if;

  update public.profiles
  set onboarded_at = now(),
      preferred_locale = p_locale,
      full_name = coalesce(full_name, p_store_name)
  where id = v_user_id;

  insert into public.notifications (user_id, title, body, type, metadata)
  values (
    v_user_id,
    'مرحباً بك في PageMax AI',
    format('تمت إضافة %s نجمة تجريبية إلى رصيدك.', v_trial),
    'trial_granted',
    jsonb_build_object('stars', v_trial)
  );

  insert into public.analytics_events (user_id, workspace_id, event_name, properties)
  values (
    v_user_id,
    v_workspace_id,
    'onboarding_completed',
    jsonb_build_object('trial_stars', v_trial)
  );

  return v_workspace_id;
end;
$$;

revoke all on function public.complete_onboarding(text, text, text, public.app_locale, text, text) from public;
grant execute on function public.complete_onboarding(text, text, text, public.app_locale, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Credits: reserve / commit / refund
-- ---------------------------------------------------------------------------
create or replace function public.reserve_generation_credits(
  p_workspace_id uuid,
  p_generation_id uuid,
  p_amount integer
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_available integer;
  v_user_id uuid := auth.uid();
begin
  if p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  if v_user_id is null and not private.is_admin() then
    -- service_role has no auth.uid(); allow if called as postgres/service
    if current_user not in ('postgres', 'service_role', 'supabase_admin') then
      raise exception 'NOT_AUTHENTICATED';
    end if;
  elsif v_user_id is not null
        and not private.is_workspace_member(p_workspace_id)
        and not private.is_admin() then
    raise exception 'FORBIDDEN';
  end if;

  select available into v_available
  from public.credit_balances
  where workspace_id = p_workspace_id
  for update;

  if v_available is null then
    raise exception 'NO_BALANCE';
  end if;

  if v_available < p_amount then
    raise exception 'INSUFFICIENT_STARS';
  end if;

  update public.credit_balances
  set available = available - p_amount,
      reserved = reserved + p_amount,
      updated_at = now()
  where workspace_id = p_workspace_id
  returning available into v_available;

  insert into public.credit_transactions (
    workspace_id, type, amount, balance_after, reference_type, reference_id, created_by
  )
  values (
    p_workspace_id,
    'generation',
    -p_amount,
    v_available,
    'generation',
    p_generation_id,
    v_user_id
  );

  return v_available;
exception
  when unique_violation then
    select available into v_available
    from public.credit_balances
    where workspace_id = p_workspace_id;
    return v_available;
end;
$$;

create or replace function public.commit_generation_credits(
  p_workspace_id uuid,
  p_generation_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_amount integer;
begin
  select abs(amount) into v_amount
  from public.credit_transactions
  where workspace_id = p_workspace_id
    and type = 'generation'
    and reference_type = 'generation'
    and reference_id = p_generation_id;

  if v_amount is null then
    raise exception 'NO_RESERVATION';
  end if;

  update public.credit_balances
  set reserved = greatest(reserved - v_amount, 0),
      lifetime_spent = lifetime_spent + v_amount,
      updated_at = now()
  where workspace_id = p_workspace_id;
end;
$$;

create or replace function public.refund_generation_credits(
  p_workspace_id uuid,
  p_generation_id uuid
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_amount integer;
  v_available integer;
begin
  select abs(amount) into v_amount
  from public.credit_transactions
  where workspace_id = p_workspace_id
    and type = 'generation'
    and reference_type = 'generation'
    and reference_id = p_generation_id;

  if v_amount is null then
    raise exception 'NO_RESERVATION';
  end if;

  if exists (
    select 1
    from public.credit_transactions
    where workspace_id = p_workspace_id
      and type = 'refund'
      and reference_type = 'generation'
      and reference_id = p_generation_id
  ) then
    select available into v_available
    from public.credit_balances
    where workspace_id = p_workspace_id;
    return v_available;
  end if;

  update public.credit_balances
  set reserved = greatest(reserved - v_amount, 0),
      available = available + v_amount,
      updated_at = now()
  where workspace_id = p_workspace_id
  returning available into v_available;

  insert into public.credit_transactions (
    workspace_id, type, amount, balance_after, reference_type, reference_id
  )
  values (
    p_workspace_id,
    'refund',
    v_amount,
    v_available,
    'generation',
    p_generation_id
  );

  return v_available;
end;
$$;

create or replace function public.grant_credits(
  p_workspace_id uuid,
  p_amount integer,
  p_type public.credit_transaction_type,
  p_reference_type text,
  p_reference_id uuid,
  p_metadata jsonb default '{}'::jsonb
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_available integer;
begin
  if p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  update public.credit_balances
  set available = available + p_amount,
      lifetime_earned = lifetime_earned + p_amount,
      updated_at = now()
  where workspace_id = p_workspace_id
  returning available into v_available;

  if v_available is null then
    raise exception 'NO_BALANCE';
  end if;

  insert into public.credit_transactions (
    workspace_id, type, amount, balance_after, reference_type, reference_id, metadata
  )
  values (
    p_workspace_id,
    p_type,
    p_amount,
    v_available,
    p_reference_type,
    p_reference_id,
    coalesce(p_metadata, '{}'::jsonb)
  );

  return v_available;
exception
  when unique_violation then
    select available into v_available
    from public.credit_balances
    where workspace_id = p_workspace_id;
    return v_available;
end;
$$;

revoke all on function public.reserve_generation_credits(uuid, uuid, integer) from public;
revoke all on function public.commit_generation_credits(uuid, uuid) from public;
revoke all on function public.refund_generation_credits(uuid, uuid) from public;
revoke all on function public.grant_credits(uuid, integer, public.credit_transaction_type, text, uuid, jsonb) from public;

grant execute on function public.reserve_generation_credits(uuid, uuid, integer) to authenticated, service_role;
grant execute on function public.commit_generation_credits(uuid, uuid) to authenticated, service_role;
grant execute on function public.refund_generation_credits(uuid, uuid) to authenticated, service_role;
grant execute on function public.grant_credits(uuid, integer, public.credit_transaction_type, text, uuid, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.credit_balances enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.plans enable row level security;
alter table public.star_packages enable row level security;
alter table public.app_settings enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.templates enable row level security;
alter table public.ai_tools enable row level security;
alter table public.ai_settings enable row level security;
alter table public.landing_pages enable row level security;
alter table public.landing_page_versions enable row level security;
alter table public.generations enable row level security;
alter table public.email_deliveries enable row level security;
alter table public.notifications enable row level security;
alter table public.admin_logs enable row level security;
alter table public.analytics_events enable row level security;

create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or private.is_admin());

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "workspaces_member_select" on public.workspaces
  for select to authenticated
  using (private.is_workspace_member(id) or private.is_admin());

create policy "workspaces_owner_update" on public.workspaces
  for update to authenticated
  using (owner_id = auth.uid() or private.is_admin())
  with check (owner_id = auth.uid() or private.is_admin());

create policy "workspace_members_select" on public.workspace_members
  for select to authenticated
  using (user_id = auth.uid() or private.is_workspace_member(workspace_id) or private.is_admin());

create policy "credits_member_select" on public.credit_balances
  for select to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "credit_tx_member_select" on public.credit_transactions
  for select to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "plans_public_select" on public.plans
  for select to anon, authenticated
  using (is_active or private.is_admin());

create policy "star_packages_public_select" on public.star_packages
  for select to anon, authenticated
  using (is_active or private.is_admin());

create policy "templates_public_select" on public.templates
  for select to anon, authenticated
  using (is_active or private.is_admin());

create policy "ai_tools_select" on public.ai_tools
  for select to authenticated
  using (active or private.is_admin());

create policy "app_settings_admin" on public.app_settings
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "ai_settings_admin_all" on public.ai_settings
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "ai_settings_authenticated_select" on public.ai_settings
  for select to authenticated
  using (true);

create policy "subscriptions_member" on public.subscriptions
  for select to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "payments_member" on public.payments
  for select to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "payment_events_admin" on public.payment_events
  for select to authenticated
  using (private.is_admin());

create policy "products_member" on public.products
  for all to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin())
  with check (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "product_images_member" on public.product_images
  for all to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (private.is_workspace_member(p.workspace_id) or private.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (private.is_workspace_member(p.workspace_id) or private.is_admin())
    )
  );

create policy "landing_pages_member" on public.landing_pages
  for all to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin())
  with check (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "landing_page_versions_member" on public.landing_page_versions
  for all to authenticated
  using (
    exists (
      select 1 from public.landing_pages lp
      where lp.id = landing_page_id
        and (private.is_workspace_member(lp.workspace_id) or private.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.landing_pages lp
      where lp.id = landing_page_id
        and (private.is_workspace_member(lp.workspace_id) or private.is_admin())
    )
  );

create policy "generations_member" on public.generations
  for all to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin())
  with check (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "email_deliveries_member" on public.email_deliveries
  for select to authenticated
  using (private.is_workspace_member(workspace_id) or private.is_admin());

create policy "notifications_own" on public.notifications
  for select to authenticated
  using (user_id = auth.uid() or private.is_admin());

create policy "notifications_own_update" on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "admin_logs_admin" on public.admin_logs
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "analytics_admin" on public.analytics_events
  for select to authenticated
  using (private.is_admin() or user_id = auth.uid());

-- Admin write policies for catalog tables
create policy "plans_admin_write" on public.plans
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "star_packages_admin_write" on public.star_packages
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "templates_admin_write" on public.templates
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "ai_tools_admin_write" on public.ai_tools
  for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'product-images',
    'product-images',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'landing-pages',
    'landing-pages',
    false,
    20971520,
    array['image/jpeg']
  ),
  (
    'workspace-assets',
    'workspace-assets',
    false,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  )
on conflict (id) do nothing;

create policy "storage_member_select"
on storage.objects for select to authenticated
using (
  bucket_id in ('product-images', 'landing-pages', 'workspace-assets')
  and (
    private.is_admin()
    or (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and private.is_workspace_member(((storage.foldername(name))[1])::uuid)
    )
  )
);

create policy "storage_member_insert"
on storage.objects for insert to authenticated
with check (
  bucket_id in ('product-images', 'landing-pages', 'workspace-assets')
  and (
    private.is_admin()
    or (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and private.is_workspace_member(((storage.foldername(name))[1])::uuid)
    )
  )
);

create policy "storage_member_update"
on storage.objects for update to authenticated
using (
  bucket_id in ('product-images', 'landing-pages', 'workspace-assets')
  and (
    private.is_admin()
    or (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and private.is_workspace_member(((storage.foldername(name))[1])::uuid)
    )
  )
)
with check (
  bucket_id in ('product-images', 'landing-pages', 'workspace-assets')
  and (
    private.is_admin()
    or (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and private.is_workspace_member(((storage.foldername(name))[1])::uuid)
    )
  )
);

create policy "storage_member_delete"
on storage.objects for delete to authenticated
using (
  bucket_id in ('product-images', 'landing-pages', 'workspace-assets')
  and (
    private.is_admin()
    or (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      and private.is_workspace_member(((storage.foldername(name))[1])::uuid)
    )
  )
);
