-- =====================================================================
-- CITY PULSE · registrazione con email e password
-- Il profilo nasce in automatico alla registrazione, con nome, consenso ai Termini
-- (data e ora) e scelta sulla newsletter. La lingua scelta nell'app diventa quella delle email.
-- =====================================================================
alter table public.profiles add column if not exists terms_accepted_at timestamptz;
alter table public.profiles add column if not exists marketing_opt_in boolean not null default false;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}');
begin
  insert into public.profiles (id, full_name, avatar_url, terms_accepted_at, marketing_opt_in, lang)
  values (new.id,
          left(coalesce(nullif(trim(m->>'full_name'), ''), nullif(trim(m->>'name'), ''), split_part(new.email, '@', 1)), 80),
          m->>'avatar_url',
          case when m ? 'terms_accepted_at' then now() end,           -- l'ora la mette il server, non il browser
          coalesce((m->>'marketing')::boolean, false),
          case when m->>'lang' in ('it','en') then m->>'lang' else 'it' end)
  on conflict (id) do nothing;
  return new;
end $$;

-- chi entra con Google o Apple accetta i Termini al primo accesso nell'app
create or replace function public.accept_terms(p_marketing boolean default null) returns void
language sql security definer set search_path = public as $$
  update profiles set terms_accepted_at = coalesce(terms_accepted_at, now()),
                      marketing_opt_in = coalesce(p_marketing, marketing_opt_in)
   where id = auth.uid();
$$;
grant execute on function public.accept_terms(boolean) to authenticated;
