-- =====================================================
-- Excavation et Construction Paul — installation Supabase
-- À coller une seule fois dans Supabase > SQL Editor > Run.
-- =====================================================

-- 1. Le contenu du site (une seule ligne, modifiable depuis admin.html)
create table if not exists public.paul_site_content (
    id         int primary key default 1 check (id = 1),
    data       jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

insert into public.paul_site_content (id, data)
values (1, '{}'::jsonb)
on conflict (id) do nothing;

-- 2. La liste des comptes qui ont le droit de modifier le site
create table if not exists public.paul_site_admins (
    user_id uuid primary key references auth.users (id) on delete cascade
);

-- 3. Sécurité : tout le monde peut lire le contenu, seuls les admins peuvent le modifier
alter table public.paul_site_content enable row level security;
alter table public.paul_site_admins  enable row level security;

grant select on public.paul_site_content to anon, authenticated;
grant update on public.paul_site_content to authenticated;
grant select on public.paul_site_admins  to authenticated;

drop policy if exists "Lecture publique du contenu" on public.paul_site_content;
create policy "Lecture publique du contenu"
    on public.paul_site_content for select
    using (true);

drop policy if exists "Modification par les admins" on public.paul_site_content;
create policy "Modification par les admins"
    on public.paul_site_content for update
    to authenticated
    using      (exists (select 1 from public.paul_site_admins a where a.user_id = (select auth.uid())))
    with check (exists (select 1 from public.paul_site_admins a where a.user_id = (select auth.uid())));

drop policy if exists "Un admin voit sa propre ligne" on public.paul_site_admins;
create policy "Un admin voit sa propre ligne"
    on public.paul_site_admins for select
    to authenticated
    using (user_id = (select auth.uid()));

-- 4. Donner le droit de modifier à ton compte.
--    Crée d'abord le compte dans Authentication > Users > Add user,
--    remplace le courriel ci-dessous par le sien, puis lance ce fichier.
insert into public.paul_site_admins (user_id)
select id from auth.users where email = 'REMPLACE-PAR-TON-COURRIEL@exemple.com'
on conflict (user_id) do nothing;
