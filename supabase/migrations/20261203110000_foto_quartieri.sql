-- =====================================================================
-- CITY PULSE · foto dei quartieri, caricate dalla gente
-- Galleria condivisa per ogni quartiere: chi ha un account carica le sue foto,
-- tutti le vedono, si mettono "mi piace", si segnalano. Moderazione dal pannello admin.
-- =====================================================================
insert into storage.buckets (id, name, public) values ('zone-photos', 'zone-photos', true) on conflict (id) do nothing;
-- percorso: <quartiere>/<id utente>/<file>.jpg
create policy zphotos_read on storage.objects for select using (bucket_id = 'zone-photos');
create policy zphotos_write on storage.objects for insert to authenticated
  with check (bucket_id = 'zone-photos' and (storage.foldername(name))[2] = auth.uid()::text);
create policy zphotos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'zone-photos' and ((storage.foldername(name))[2] = auth.uid()::text or public.is_admin()));

create table public.zone_photos (
  id         uuid primary key default gen_random_uuid(),
  zone_slug  text not null check (zone_slug ~ '^[a-z0-9-]{2,40}$'),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  path       text not null unique,
  url        text not null,
  caption    text check (char_length(caption) <= 140),
  width      int, height int,
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);
create index zone_photos_zone_idx on public.zone_photos (zone_slug, created_at desc) where not hidden;
alter table public.zone_photos enable row level security;
create policy zp_read on public.zone_photos for select using (not hidden or user_id = auth.uid() or public.is_admin());
create policy zp_insert on public.zone_photos for insert to authenticated
  with check (user_id = auth.uid() and path like zone_slug || '/' || auth.uid()::text || '/%');
create policy zp_update on public.zone_photos for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and hidden = false);
create policy zp_delete on public.zone_photos for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- non si possono nascondere o "sbloccare" da soli: lo stato hidden lo cambia solo un admin
create or replace function private.zp_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.hidden := false;
    if (select count(*) from zone_photos where user_id = new.user_id and created_at > now() - interval '24 hours') >= 20 then
      raise exception 'Hai già caricato 20 foto oggi: riprova domani';
    end if;
  elsif new.hidden is distinct from old.hidden and not public.is_admin() then
    raise exception 'Non autorizzato';
  end if;
  return new;
end $$;
create trigger zone_photos_guard before insert or update on public.zone_photos for each row execute function private.zp_guard();

create table public.zone_photo_likes (
  photo_id uuid not null references public.zone_photos(id) on delete cascade,
  user_id  uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (photo_id, user_id)
);
alter table public.zone_photo_likes enable row level security;
create policy zpl_read on public.zone_photo_likes for select using (true);
create policy zpl_own on public.zone_photo_likes for insert to authenticated with check (user_id = auth.uid());
create policy zpl_del on public.zone_photo_likes for delete to authenticated using (user_id = auth.uid());

-- galleria pubblica: autore (solo il nome), mi piace, se piace a me, se è mia
create view public.public_zone_photos with (security_invoker = true) as
select p.id, p.zone_slug, p.url, p.caption, p.width, p.height, p.created_at,
       pr.full_name as author, (p.user_id = auth.uid()) as mine,
       (select count(*) from zone_photo_likes l where l.photo_id = p.id)::int as likes,
       exists (select 1 from zone_photo_likes l where l.photo_id = p.id and l.user_id = auth.uid()) as liked
  from zone_photos p join profiles pr on pr.id = p.user_id
 where not p.hidden and pr.deleted_at is null;
grant select on public.public_zone_photos to anon, authenticated;

-- quante foto ha ogni quartiere (per le copertine)
create or replace function public.zone_photo_counts() returns table (zone_slug text, photos int, cover text)
language sql stable security definer set search_path = public as $$
  select z.zone_slug, count(*)::int,
         (select url from zone_photos x where x.zone_slug = z.zone_slug and not x.hidden
           order by (select count(*) from zone_photo_likes l where l.photo_id = x.id) desc, x.created_at desc limit 1)
    from zone_photos z where not z.hidden group by z.zone_slug;
$$;
grant execute on function public.zone_photo_counts() to anon, authenticated;

-- le foto si possono segnalare e l'admin le nasconde
alter table public.reports drop constraint if exists reports_target_type_check;
alter table public.reports add constraint reports_target_type_check check (target_type in ('review','event','user','organizer','photo'));

create or replace function public.admin_moderate(p_report uuid, p_action text, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare r reports;
begin
  if not public.is_admin() then raise exception 'Solo admin'; end if;
  select * into r from reports where id = p_report for update;
  if not found then raise exception 'Segnalazione inesistente'; end if;
  if p_action = 'hide' and r.target_type = 'review' then update reviews set hidden = true where id = r.target_id; end if;
  if p_action = 'hide' and r.target_type = 'event' then update events set status = 'draft' where id = r.target_id; end if;
  if p_action = 'hide' and r.target_type = 'organizer' then perform public.admin_set_organizer(r.target_id, 'suspended', p_note); end if;
  if p_action = 'hide' and r.target_type = 'photo' then update zone_photos set hidden = true where id = r.target_id; end if;
  update reports set status = case when p_action = 'dismiss' then 'dismissed' else 'resolved' end,
                     resolution = coalesce(p_note, p_action), handled_by = auth.uid(), handled_at = now()
   where id = p_report;
end $$;

-- le foto finiscono anche nell'esportazione dei dati personali; la cancellazione account le elimina (on delete cascade)
create or replace function public.my_zone_photos() returns table (zone_slug text, url text, caption text, created_at timestamptz, likes int)
language sql stable security definer set search_path = public as $$
  select p.zone_slug, p.url, p.caption, p.created_at, (select count(*) from zone_photo_likes l where l.photo_id = p.id)::int
    from zone_photos p where p.user_id = auth.uid() order by p.created_at desc;
$$;
grant execute on function public.my_zone_photos() to authenticated;

-- account cancellato: spariscono anche le sue foto e i suoi "mi piace" (i file li toglie la funzione delete-account)
create or replace function private.zp_on_profile_deleted() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.deleted_at is not null and old.deleted_at is null then
    delete from zone_photo_likes where user_id = new.id;
    delete from zone_photos where user_id = new.id;
  end if;
  return new;
end $$;
create trigger profiles_zp_cleanup after update of deleted_at on public.profiles for each row execute function private.zp_on_profile_deleted();
