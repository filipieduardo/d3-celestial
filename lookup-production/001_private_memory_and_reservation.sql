-- LOOK UP! production deployment step 1: private photos and permanent reservations.
-- Run in the existing lookupgift Supabase SQL Editor as postgres.
-- Transactional; does not enable stock, publish products or process payments.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('lookup-gift-memories','lookup-gift-memories',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
do $$ begin
 if exists(select 1 from storage.buckets where id='lookup-gift-memories' and public) then
  raise exception 'Gift memory bucket must be private';
 end if;
end $$;
create table if not exists public.gift_memories (
 registration_id uuid primary key references public.registrations(id) on delete cascade,
 object_key text not null unique check (object_key ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.](jpg|png|webp)$'),
 mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp')),
 byte_size integer not null check (byte_size between 1 and 5242880),
 created_at timestamptz not null default now()
);
alter table public.gift_memories enable row level security;
revoke all on public.gift_memories from public,anon,authenticated;
grant select,insert,update,delete on public.gift_memories to service_role;
-- Preserve star reservation even if the associated personal data is later erased.
create table if not exists public.star_dedication_reservations(
 star_id bigint primary key references public.stars(id) on delete restrict,
 reserved_at timestamptz not null default now()
);
alter table public.star_dedication_reservations enable row level security;
revoke all on public.star_dedication_reservations from public,anon,authenticated,service_role;
grant select on public.star_dedication_reservations to service_role;
insert into public.star_dedication_reservations(star_id)
 select rs.star_id from public.registration_stars rs
 join public.registrations r on r.id=rs.registration_id where not r.is_test
 on conflict do nothing;
create or replace function public.reserve_star_permanently() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.star_dedication_reservations where star_id=new.star_id) then
  raise exception 'This star is permanently reserved';
 end if;
 if exists(select 1 from public.registrations where id=new.registration_id and not is_test) then
  insert into public.star_dedication_reservations(star_id) values(new.star_id);
 end if;
 return new;
end $$;
revoke all on function public.reserve_star_permanently() from public,anon,authenticated;
drop trigger if exists lookup_reserve_star on public.registration_stars;
create trigger lookup_reserve_star before insert on public.registration_stars
 for each row execute function public.reserve_star_permanently();
-- Guard against reassignment via UPDATE, and converting an unreserved test to paid.
create or replace function public.prevent_star_reassignment() returns trigger
language plpgsql set search_path='' as $$
begin
 if new.star_id is distinct from old.star_id or new.registration_id is distinct from old.registration_id then
  raise exception 'Star assignment cannot be changed';
 end if;
 return new;
end $$;
drop trigger if exists lookup_guard_assignment on public.registration_stars;
create trigger lookup_guard_assignment before update on public.registration_stars
 for each row execute function public.prevent_star_reassignment();
create or replace function public.prevent_test_promotion() returns trigger
language plpgsql set search_path='' as $$
begin
 if new.is_test is distinct from old.is_test then raise exception 'Test status is immutable'; end if;
 return new;
end $$;
drop trigger if exists lookup_guard_test on public.registrations;
create trigger lookup_guard_test before update of is_test on public.registrations
 for each row execute function public.prevent_test_promotion();
-- Payment idempotency per paid Shopify line item.
create table if not exists public.shopify_paid_lines(
 shop_domain text not null,
 order_id text not null,
 line_item_id text not null,
 registration_id uuid unique references public.registrations(id) on delete set null,
 created_at timestamptz not null default now(),
 primary key(shop_domain,order_id,line_item_id)
);
alter table public.shopify_paid_lines enable row level security;
revoke all on public.shopify_paid_lines from public,anon,authenticated;
grant select,insert,update on public.shopify_paid_lines to service_role;
-- Resolve memory only for a valid private recipient token. Never grant to client roles.
create or replace function public.get_private_gift_memory(p_token_hash text)
returns table(object_key text,mime_type text)
language sql stable security definer set search_path='' as $$
 select m.object_key,m.mime_type
 from public.gift_pages g join public.gift_memories m on m.registration_id=g.registration_id
 where g.token_hash=p_token_hash and g.revoked_at is null
 and (g.expires_at is null or g.expires_at>now())
 limit 1
$$;
revoke all on function public.get_private_gift_memory(text) from public,anon,authenticated;
grant execute on function public.get_private_gift_memory(text) to service_role;
commit;
-- Expected: all five verification checks return true.
select
 (select not public from storage.buckets where id='lookup-gift-memories') as private_bucket,
 (to_regclass('public.gift_memories') is not null) as photo_table,
 (to_regclass('public.star_dedication_reservations') is not null) as permanent_ledger,
 (exists(select 1 from pg_trigger where tgname='lookup_reserve_star' and not tgisinternal)) as reservation_trigger,
 (not has_function_privilege('anon','public.get_private_gift_memory(text)','EXECUTE')
  and has_function_privilege('service_role','public.get_private_gift_memory(text)','EXECUTE')) as token_rpc_protected;
