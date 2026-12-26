-- Owner-only admin actions: stop a sales rep, permanently delete a shop.
create function private.set_rep_active(target uuid, turn_on boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not private.is_owner() then raise exception 'owner only'; end if;
  update public.profiles set active = turn_on where id = target and role = 'rep';
  if not found then raise exception 'rep not found'; end if;
  if not turn_on then update public.shops set assigned_to = null where assigned_to = target; end if;
end $$;

create function private.delete_shop(target uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not private.is_owner() then raise exception 'owner only'; end if;
  delete from public.activities where shop_id = target;
  delete from public.contacts where shop_id = target;
  delete from public.shops where id = target;
  if not found then raise exception 'shop not found'; end if;
end $$;

create function public.set_rep_active(target uuid, turn_on boolean) returns void
language sql set search_path to 'public' as $$ select private.set_rep_active(target, turn_on) $$;
create function public.delete_shop(target uuid) returns void
language sql set search_path to 'public' as $$ select private.delete_shop(target) $$;

revoke all on function private.set_rep_active(uuid, boolean), private.delete_shop(uuid),
  public.set_rep_active(uuid, boolean), public.delete_shop(uuid) from public, anon;
grant execute on function private.set_rep_active(uuid, boolean), private.delete_shop(uuid),
  public.set_rep_active(uuid, boolean), public.delete_shop(uuid) to authenticated;
