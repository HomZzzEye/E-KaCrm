-- Area and delivery-fee questions, used to build the zone price table.
alter table public.shops add column if not exists top_areas text;
alter table public.shops add column if not exists farthest_area text;
alter table public.shops add column if not exists fee_near integer;
alter table public.shops add column if not exists fee_far integer;

do $$
declare def text;
begin
  select pg_get_functiondef('public.log_result(jsonb)'::regprocedure) into def;
  if position('farthest_area' in def) = 0 then
    def := replace(def, 'mgr_phone_status = coalesce(v_mgr, mgr_phone_status),',
      'mgr_phone_status = coalesce(v_mgr, mgr_phone_status),
    top_areas = coalesce(nullif(p->>''top_areas'',''''), top_areas),
    farthest_area = coalesce(nullif(p->>''farthest_area'',''''), farthest_area),
    fee_near = coalesce(nullif(p->>''fee_near'','''')::int, fee_near),
    fee_far = coalesce(nullif(p->>''fee_far'','''')::int, fee_far),');
    execute def;
  end if;
end $$;
