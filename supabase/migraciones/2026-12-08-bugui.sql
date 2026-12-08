-- Migración 2026-12-08: Bugui con ropa puesta y comidas. Se puede correr más de una vez.

alter table public.perfiles add column if not exists puesto text[] not null default '{}';

create or replace function public.cuidar_perfil() returns trigger
language plpgsql security invoker set search_path = public as $$
begin
  -- El SQL Editor de Supabase (postgres) sí puede cambiar roles; las personas desde la app no.
  if current_user not in ('postgres', 'supabase_admin', 'service_role') and not es_equipo() then
    new.rol := old.rol;
    new.es_uaem := old.es_uaem;
    -- Los accesorios solo se ganan canjeando puntos (canjear() marca mc.canje)
    if coalesce(current_setting('mc.canje', true), '') <> '1' then
      new.accesorios := old.accesorios;
    end if;
  end if;
  -- Solo se puede poner lo que se tiene
  new.puesto := coalesce(array(select a from unnest(new.puesto) a where a = any(new.accesorios)), '{}');
  return new;
end $$;
-- ───────────── Comidas de Bugui ─────────────
-- Cada vez que alguien separa bien en el juego, Bugui come. No da puntos.
create table if not exists public.comidas (
  id bigserial primary key,
  usuario uuid not null default auth.uid() references perfiles(id) on delete cascade,
  creado timestamptz not null default now(),
  motivo text not null default 'juego' check (motivo in ('juego'))
);
alter table comidas enable row level security;
drop policy if exists comidas_ver on comidas;
create policy comidas_ver on comidas for select using (usuario = auth.uid());
revoke insert, update, delete on comidas from anon, authenticated;

create or replace function public.dar_de_comer() returns int
language plpgsql security definer set search_path = public as $$
declare hoy int;
begin
  if auth.uid() is null then raise exception 'Necesitas una cuenta'; end if;
  perform pg_advisory_xact_lock(hashtext('comer' || auth.uid()::text));
  select count(*) into hoy from comidas where usuario = auth.uid() and creado >= date_trunc('day', now());
  if hoy >= 5 then raise exception 'Bugui ya comió mucho hoy'; end if;
  insert into comidas (usuario) values (auth.uid());
  return 4 - hoy;
end $$;

create or replace function public.canjear(p_premio uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pr premios; puntos int;
begin
  if auth.uid() is null then raise exception 'Necesitas una cuenta'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  select * into pr from premios where id = p_premio and vigente;
  if not found then raise exception 'Ese premio ya no está disponible'; end if;
  puntos := mis_puntos();
  if puntos < pr.costo_puntos then raise exception 'Te faltan % puntos', pr.costo_puntos - puntos; end if;
  insert into canjes (usuario, premio, costo) values (auth.uid(), pr.id, pr.costo_puntos);
  if pr.tipo = 'accesorio' and pr.accesorio is not null then
    perform set_config('mc.canje', '1', true);
    update perfiles set accesorios = array(select distinct unnest(accesorios || pr.accesorio)),
      puesto = array(select distinct unnest(puesto || pr.accesorio)) where id = auth.uid();
  end if;
  return jsonb_build_object('titulo', pr.titulo, 'codigo', pr.codigo, 'tipo', pr.tipo);
end $$;

create or replace view public.mis_totales as
  select auth.uid() as usuario,
    coalesce((select sum(kilos) from entregas where usuario = auth.uid()), 0)::float8 as kilos,
    coalesce((select sum(kilos) from entregas where usuario = auth.uid()
              and creado >= date_trunc('month', now())), 0)::float8 as kilos_mes,
    (select count(*) from entregas where usuario = auth.uid())::int as entregas,
    (select max(creado) from entregas where usuario = auth.uid()) as ultima_entrega,
    (select count(*) from reportes where usuario = auth.uid() and estado in ('publicado','atendido'))::int as reportes,
    (select count(*) from firmas where usuario = auth.uid())::int as firmas,
    (select max(creado) from (
        select creado from entregas where usuario = auth.uid()
        union all select creado from reportes where usuario = auth.uid()
        union all select creado from firmas where usuario = auth.uid()
        union all select creado from bitacora where usuario = auth.uid()
        union all select creado from comidas where usuario = auth.uid()) t) as ultima_actividad;

grant select on public.mis_totales to anon, authenticated;
grant execute on function public.dar_de_comer() to authenticated;

-- Nadie pierde la ropa que ya traía
update perfiles set puesto = accesorios where puesto = '{}' and accesorios <> '{}';

-- Accesorios nuevos
insert into premios (titulo, descripcion, costo_puntos, tipo, accesorio)
select v.* from (values
  ('Paliacate', 'Un paliacate verde bosque.', 60, 'accesorio', 'paliacate'),
  ('Sombrero de paja', 'Para los días de sol en Cuernavaca.', 100, 'accesorio', 'sombrero'),
  ('Mochila de reciclaje', 'Para cargar las botellas al acopio.', 150, 'accesorio', 'mochila')
) as v(titulo, descripcion, costo_puntos, tipo, accesorio)
where not exists (select 1 from premios p where p.accesorio = v.accesorio);
