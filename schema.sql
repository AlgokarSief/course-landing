-- Run once in Supabase > SQL Editor. Passwords live in Supabase's auth schema (hashed), not here.
create table public.bookings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  course text not null check (course in ('Web Development','Python Basics','UI Design')),
  full_name text not null,
  phone text,
  created_at timestamptz not null default now()
);
alter table public.bookings enable row level security;
create policy "own bookings: read"   on public.bookings for select to authenticated using (user_id = auth.uid());
create policy "own bookings: insert" on public.bookings for insert to authenticated with check (user_id = auth.uid());
create policy "own bookings: delete" on public.bookings for delete to authenticated using (user_id = auth.uid());
-- Data API access (the project was created with "grant access to new tables automatically" off)
grant usage on schema public to authenticated;
grant select, insert, delete on public.bookings to authenticated;
-- Hardening: length caps and a per-user limit (blocks junk/spam rows)
alter table public.bookings add constraint bookings_name_len check (char_length(full_name) between 1 and 100);
alter table public.bookings add constraint bookings_phone_len check (phone is null or char_length(phone) <= 30);
create function public.limit_bookings() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.bookings where user_id = new.user_id) >= 20 then
    raise exception 'Booking limit reached';
  end if;
  return new;
end $$;
create trigger bookings_limit before insert on public.bookings for each row execute function public.limit_bookings();
