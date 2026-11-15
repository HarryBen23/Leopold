-- =====================================================
-- Excavation et Construction Paul — photos du site
-- À coller une seule fois dans Supabase > SQL Editor > Run
-- (après setup.sql). Ne supprime rien d'existant.
-- =====================================================

-- 1. Un dossier public pour les photos du site
insert into storage.buckets (id, name, public)
values ('paul-site', 'paul-site', true)
on conflict (id) do nothing;

-- 2. Seuls les comptes inscrits dans paul_site_admins peuvent y envoyer des photos.
--    (La lecture est publique parce que le dossier est public.)
drop policy if exists "paul-site : envoi par les admins" on storage.objects;
create policy "paul-site : envoi par les admins"
    on storage.objects for insert
    to authenticated
    with check (
        bucket_id = 'paul-site'
        and exists (select 1 from public.paul_site_admins a where a.user_id = (select auth.uid()))
    );
