-- Pricing questions as numbers, and lock approval columns on profiles.
alter table public.shops add column if not exists couriers_count integer;
alter table public.shops add column if not exists courier_daily_pay integer;

do $$
declare def text;
begin
  select pg_get_functiondef('public.log_result(jsonb)'::regprocedure) into def;
  if position('couriers_count' in def) = 0 then
    def := replace(def, 'mgr_phone_status = coalesce(v_mgr, mgr_phone_status),',
      'mgr_phone_status = coalesce(v_mgr, mgr_phone_status),
    couriers_count = coalesce(nullif(p->>''couriers_count'','''')::int, couriers_count),
    courier_daily_pay = coalesce(nullif(p->>''courier_daily_pay'','''')::int, courier_daily_pay),');
    execute def;
  end if;
end $$;

revoke insert, update, delete on public.profiles from authenticated, anon;
grant update (full_name, phone, telegram_chat_id) on public.profiles to authenticated;
