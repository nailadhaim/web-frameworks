begin;

drop policy if exists "Brouwsels lezen" on public.brews;
drop policy if exists "Eigen brouwsels lezen" on public.brews;
create policy "Eigen brouwsels lezen" on public.brews
  for select to authenticated using ((select auth.uid()) = player_id);

create or replace function public.record_brew(p_potion_id bigint)
returns table (is_new boolean, discovered_at timestamptz)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.discoveries (potion_id) values (p_potion_id)
    on conflict (player_id, potion_id) do nothing;
  is_new := found;

  insert into public.brews (potion_id) values (p_potion_id);

  select d.discovered_at into strict discovered_at
    from public.discoveries d
    where d.player_id = auth.uid() and d.potion_id = p_potion_id;
  return next;
end;
$$;

revoke execute on function public.record_brew(bigint) from public, anon;
grant execute on function public.record_brew(bigint) to authenticated;

commit;
