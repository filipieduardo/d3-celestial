create table public.lookup_test_gifts (
 token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=1600000),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '7 days')
);
alter table public.lookup_test_gifts enable row level security;
revoke all on public.lookup_test_gifts from public, anon, authenticated;
grant select,insert,delete on public.lookup_test_gifts to service_role;
create index lookup_test_gifts_expiry on public.lookup_test_gifts(expires_at);
create function public.create_lookup_test_gift(p_hash text,p_payload jsonb) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(742819302);
 delete from public.lookup_test_gifts where expires_at<=now();
 if (select count(*) from public.lookup_test_gifts)>=50 then return false; end if;
 insert into public.lookup_test_gifts(token_hash,payload) values(p_hash,p_payload);
 return true;
end;$$;
revoke all on function public.create_lookup_test_gift(text,jsonb) from public,anon,authenticated;
grant execute on function public.create_lookup_test_gift(text,jsonb) to service_role;