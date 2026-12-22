-- Lucía · Aprende Jugando — perfiles y progreso por cuenta de adulto.
-- Principio: el dispositivo manda (funciona sin internet); la nube es una copia sincronizada.
-- El PIN, los ajustes de voz y los dibujos NO suben.

create table public.consentimientos (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  version     text not null check (char_length(version) between 1 and 20),
  aceptado_en timestamptz not null default now(),
  primary key (user_id, version)
);

create table public.perfiles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ranura      smallint not null check (ranura between 0 and 2),            -- máximo 3 jugadores
  apodo       text not null check (char_length(btrim(apodo)) between 1 and 14),
  personaje   jsonb not null default '{}'::jsonb
              check (jsonb_typeof(personaje) = 'object' and octet_length(personaje::text) <= 400),
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  unique (user_id, ranura),
  unique (id, user_id)
);

create table public.progreso (
  perfil_id   uuid not null,
  user_id     uuid not null default auth.uid(),
  clave       text not null check (clave in ('niveles','config','completados','stats','explorado','stickers',
                'stickersFechas','adapt','limite','ingles','premios','colorear','extra','juegos')),
  valor       jsonb not null check (octet_length(valor::text) <= 65536),
  revision    integer not null default 1 check (revision > 0),
  actualizado timestamptz not null default now(),
  primary key (perfil_id, clave),
  foreign key (perfil_id, user_id) references public.perfiles (id, user_id) on delete cascade
);
create index progreso_user_idx on public.progreso (user_id);

-- Fecha y revisión las pone el servidor, no el cliente.
create function public.tocar() returns trigger language plpgsql set search_path = '' as $$
begin
  new.actualizado := now();
  if tg_table_name = 'progreso' then new.revision := old.revision + 1; end if;
  return new;
end $$;
create trigger perfiles_tocar before update on public.perfiles for each row execute function public.tocar();
create trigger progreso_tocar before update on public.progreso for each row execute function public.tocar();
revoke all on function public.tocar() from public, anon, authenticated;

alter table public.consentimientos enable row level security;
alter table public.perfiles        enable row level security;
alter table public.progreso        enable row level security;

-- Desde 2026 las tablas nuevas no se exponen solas: permisos explícitos y mínimos. anon: nada.
revoke all on public.consentimientos, public.perfiles, public.progreso from anon, authenticated;
grant select, insert                 on public.consentimientos to authenticated;
grant select, insert, update, delete on public.perfiles        to authenticated;
grant select, insert, update, delete on public.progreso        to authenticated;

create policy cons_ver   on public.consentimientos for select to authenticated using ((select auth.uid()) = user_id);
create policy cons_crear on public.consentimientos for insert to authenticated with check ((select auth.uid()) = user_id);

create policy perf_ver    on public.perfiles for select to authenticated using ((select auth.uid()) = user_id);
create policy perf_crear  on public.perfiles for insert to authenticated with check ((select auth.uid()) = user_id
  and exists (select 1 from public.consentimientos c where c.user_id = (select auth.uid())));   -- sin autorización no hay perfil
create policy perf_editar on public.perfiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy perf_borrar on public.perfiles for delete to authenticated using ((select auth.uid()) = user_id);

create policy prog_ver    on public.progreso for select to authenticated using ((select auth.uid()) = user_id);
create policy prog_crear  on public.progreso for insert to authenticated with check ((select auth.uid()) = user_id);
create policy prog_editar on public.progreso for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy prog_borrar on public.progreso for delete to authenticated using ((select auth.uid()) = user_id);
