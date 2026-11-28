-- EkaCRM V1 schema (fixed version of the Gemini draft)
-- Fixes: next-step rule enforced, no cascading deletes, append-only activities,
-- duplicate phone = warning (non-unique index), offline idempotency key,
-- auto profile on signup, malls as an editable list, search_path on definer fn.

-- Malls (editable list instead of a hard-coded check)
create table public.malls (
  name text primary key,
  active boolean not null default true,
  sort_order int not null default 0
);
insert into public.malls (name, sort_order) values
  ('جولف كورنر', 1), ('قرطبة', 2), ('صن جيت', 3),
  ('صن مول ١', 4), ('صن مول ٢', 5), ('النرجس', 6),
  ('جرينز مول', 7), ('سنتر ٦', 8), ('مش مؤكد', 99);

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users on delete restrict,
  full_name text not null default '',
  phone text,
  telegram_chat_id text,
  role text not null default 'rep' check (role in ('owner', 'rep')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.phone)
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'owner' and active);
$$;

-- Rounds
create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  malls text[] not null default '{}',
  start_date date not null,
  end_date date not null,
  min_target int not null default 10,
  stretch_target int not null default 20,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now()
);

-- Shops
create table public.shops (
  id uuid primary key default gen_random_uuid(),
  round_id uuid references public.rounds(id) on delete restrict,
  assigned_to uuid references public.profiles(id) on delete restrict,
  name text not null,
  mall text not null default 'مش مؤكد' references public.malls(name) on update cascade,
  shop_type text not null default 'مطعم' check (shop_type in ('مطعم','صيدلية','سوبرماركت','فاكهة','جزارة','حلويات','كافيه','تاني')),
  stage text not null default 'لسه ما اتكلمناش' check (stage in (
    'لسه ما اتكلمناش','ما وصلناش لصاحب القرار','اتكلمنا','مهتم',
    'وافق على التجربة','مضى','اتسجل في البوت','مؤجل','رفض')),
  next_step text,
  next_step_at timestamptz,
  loss_or_defer_reason text,
  agreed_launch_date date,
  bot_registered_at timestamptz,
  no_answer_streak int not null default 0,
  current_delivery text,
  orders_per_day text,
  peak_time text,
  who_pays_delivery text check (who_pays_delivery is null or who_pays_delivery in ('الزبون','المحل','بالنص')),
  monthly_delivery_spend text,
  customers_distance text,
  google_maps_url text,
  google_note text,          -- rep's own one-line note, never copied review text
  google_checked_at date,
  fixed_note text,
  legacy_notes text,         -- old Notion ملاحظات, kept as-is
  last_activity_at timestamptz,
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint active_needs_next_step check (
    stage in ('اتسجل في البوت','رفض') or (next_step is not null and next_step_at is not null)),
  constraint signed_needs_launch_date check (stage <> 'مضى' or agreed_launch_date is not null),
  constraint rejected_needs_reason check (stage <> 'رفض' or loss_or_defer_reason is not null)
);
create index idx_shops_round_stage on public.shops (round_id, stage);
create index idx_shops_next_step_at on public.shops (next_step_at);
create index idx_shops_assigned on public.shops (assigned_to);

-- Contacts
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete restrict,
  name text,
  role text not null default 'مسؤول الأوردرات' check (role in ('صاحب القرار','مسؤول الأوردرات','تاني')),
  phone_raw text not null,
  phone_normalized text not null,
  has_whatsapp boolean not null default true,
  is_primary boolean not null default true,
  created_at timestamptz not null default now()
);
create index idx_contacts_phone on public.contacts (phone_normalized);  -- warning, not unique
create index idx_contacts_shop on public.contacts (shop_id);

-- Activities (append-only)
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  client_uuid uuid not null unique,  -- offline retry safety
  shop_id uuid not null references public.shops(id) on delete restrict,
  contact_id uuid references public.contacts(id) on delete restrict,
  user_id uuid not null default auth.uid() references public.profiles(id),
  channel text not null default 'call' check (channel in ('call','whatsapp','visit','note','stage_change','assignment','import')),
  outcome text check (outcome is null or outcome in (
    'ما ردش','مشغول','رقم غلط','كلمت الموظف','كلمت صاحب القرار','مهتم',
    'وافق على التجربة','مضى','اتسجل في البوت','مؤجل','رفض','زيارة')),
  stage_before text,
  stage_after text,
  next_step_set text,
  next_step_at_set timestamptz,
  note_text text,
  created_offline boolean not null default false,
  happened_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index idx_activities_shop on public.activities (shop_id, happened_at desc);

-- Keep shops.updated_at / last_activity_at fresh
create or replace function public.touch_shop() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
create trigger shops_touch before update on public.shops
  for each row execute function public.touch_shop();

create or replace function public.activity_bumps_shop() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.shops set last_activity_at = greatest(coalesce(last_activity_at, new.happened_at), new.happened_at)
  where id = new.shop_id;
  return new;
end $$;
create trigger activities_bump after insert on public.activities
  for each row execute function public.activity_bumps_shop();

-- Row-level security
alter table public.malls enable row level security;
alter table public.profiles enable row level security;
alter table public.rounds enable row level security;
alter table public.shops enable row level security;
alter table public.contacts enable row level security;
alter table public.activities enable row level security;

create policy malls_read on public.malls for select to authenticated using (true);
create policy malls_owner_write on public.malls for all to authenticated using (public.is_owner()) with check (public.is_owner());

create policy profiles_read on public.profiles for select to authenticated using (true);
create policy profiles_self_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_owner())
  with check (public.is_owner() or (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid())));

create policy rounds_read on public.rounds for select to authenticated using (true);
create policy rounds_owner_write on public.rounds for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Reps read every shop (so nobody calls the same shop twice) but edit only their own or unassigned.
create policy shops_read on public.shops for select to authenticated using (true);
create policy shops_insert on public.shops for insert to authenticated
  with check (public.is_owner() or assigned_to = auth.uid() or assigned_to is null);
create policy shops_update on public.shops for update to authenticated
  using (public.is_owner() or assigned_to = auth.uid() or assigned_to is null)
  with check (public.is_owner() or assigned_to = auth.uid() or assigned_to is null);
-- no delete policy: shops can never be deleted from the app

create policy contacts_read on public.contacts for select to authenticated using (true);
create policy contacts_write on public.contacts for insert to authenticated with check (
  exists (select 1 from public.shops s where s.id = shop_id
          and (public.is_owner() or s.assigned_to = auth.uid() or s.assigned_to is null)));
create policy contacts_update on public.contacts for update to authenticated using (
  exists (select 1 from public.shops s where s.id = shop_id
          and (public.is_owner() or s.assigned_to = auth.uid() or s.assigned_to is null)));

create policy activities_read on public.activities for select to authenticated using (true);
create policy activities_insert on public.activities for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.shops s where s.id = shop_id
          and (public.is_owner() or s.assigned_to = auth.uid() or s.assigned_to is null)));
-- no update/delete policy: activities are append-only
