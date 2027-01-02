-- ANONYMOUS // Postfach-Setup
-- Einmalig im Supabase-Projekt (focusforge) unter SQL Editor → New query → Run ausführen.
-- Nutzt dasselbe Projekt wie die FocusForge-App (siehe ../js/config.js).

create table if not exists public.anonymous_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  payment_code text not null,
  phone text not null,
  name text,
  email text,
  questions jsonb not null default '[]'::jsonb,
  session_id text,
  meta jsonb not null default '{}'::jsonb,
  handled boolean not null default false
);

alter table public.anonymous_requests enable row level security;

-- Besucher dürfen NUR einfügen, niemals lesen/ändern/löschen.
drop policy if exists "Anonymous: INSERT only" on public.anonymous_requests;
create policy "Anonymous: INSERT only"
  on public.anonymous_requests
  for insert to anon
  with check (true);

-- Nur der Betreiber (diese E-Mail im Supabase Auth) darf lesen, abhaken und löschen.
-- Falls dein Supabase-Login eine andere E-Mail nutzt, unten anpassen.
drop policy if exists "Owner: SELECT" on public.anonymous_requests;
create policy "Owner: SELECT"
  on public.anonymous_requests
  for select to authenticated
  using (auth.jwt() ->> 'email' = 'rotkaeppchen.support@gmail.com');

drop policy if exists "Owner: UPDATE" on public.anonymous_requests;
create policy "Owner: UPDATE"
  on public.anonymous_requests
  for update to authenticated
  using (auth.jwt() ->> 'email' = 'rotkaeppchen.support@gmail.com')
  with check (auth.jwt() ->> 'email' = 'rotkaeppchen.support@gmail.com');

drop policy if exists "Owner: DELETE" on public.anonymous_requests;
create policy "Owner: DELETE"
  on public.anonymous_requests
  for delete to authenticated
  using (auth.jwt() ->> 'email' = 'rotkaeppchen.support@gmail.com');

grant insert on public.anonymous_requests to anon;
grant select, update, delete on public.anonymous_requests to authenticated;

-- Optional: alte Anfragen automatisch nach 30 Tagen entfernen (nach Abarbeitung ohnehin manuell löschen).
-- alter table public.anonymous_requests enable row level security;
