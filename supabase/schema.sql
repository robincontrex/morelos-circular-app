-- Morelos Circular · esquema de base de datos (Supabase / Postgres)
-- Pégalo completo en Supabase → SQL Editor → Run.

create extension if not exists pgcrypto;

-- ───────────── Perfiles ─────────────
create table if not exists public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  es_uaem boolean not null default false,
  rol text not null default 'usuario' check (rol in ('usuario','equipo','institucion')),
  accesorios text[] not null default '{}',
  creado timestamptz not null default now()
);
-- Lo que Bugui trae puesto (siempre dentro de accesorios)
alter table public.perfiles add column if not exists puesto text[] not null default '{}';

create or replace function public.es_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol in ('equipo','institucion'))
$$;

create or replace function public.es_equipo() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol = 'equipo')
$$;

create or replace function public.nuevo_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into perfiles (id, nombre, es_uaem)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    lower(new.email) like '%@uaem.edu.mx' or lower(new.email) like '%@uaem.mx'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users
for each row execute function public.nuevo_perfil();

alter table perfiles enable row level security;
drop policy if exists perfil_ver on perfiles;
-- Solo el equipo: la institución es la autoridad a la que se le pide, no debe ver quién es quién.
create policy perfil_ver on perfiles for select using (id = auth.uid() or es_equipo());
drop policy if exists perfil_editar on perfiles;
create policy perfil_editar on perfiles for update using (id = auth.uid()) with check (id = auth.uid());

-- Nadie se sube de rol solo: el rol y es_uaem solo los cambia el equipo.
-- Sin security definer a propósito: current_user debe ser quien hace el cambio.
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
drop trigger if exists cuidar_perfil on perfiles;
create trigger cuidar_perfil before update on perfiles for each row execute function public.cuidar_perfil();
drop policy if exists perfil_equipo on perfiles;
create policy perfil_equipo on perfiles for update using (es_equipo());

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

-- ───────────── Puntos de acopio ─────────────
create table if not exists public.puntos_acopio (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  lat double precision not null,
  lng double precision not null,
  recibe text[] not null default '{}',
  horario text,
  tipo text not null default 'fijo' check (tipo in ('fijo','evento','tienda')),
  fecha_inicio date,
  fecha_fin date,
  programa text,
  direccion text,
  por_confirmar boolean not null default true,
  creado timestamptz not null default now()
);
alter table puntos_acopio enable row level security;
drop policy if exists puntos_ver on puntos_acopio;
create policy puntos_ver on puntos_acopio for select using (true);
drop policy if exists puntos_equipo on puntos_acopio;
create policy puntos_equipo on puntos_acopio for all using (es_equipo()) with check (es_equipo());

-- ───────────── Entregas (las registra el equipo) ─────────────
create table if not exists public.entregas (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null references perfiles(id) on delete cascade,
  punto uuid references puntos_acopio(id) on delete set null,
  kilos numeric(8,2) not null check (kilos > 0 and kilos <= 500),
  categoria text,
  registrado_por uuid references perfiles(id),
  creado timestamptz not null default now()
);
alter table entregas enable row level security;
drop policy if exists entregas_ver on entregas;
create policy entregas_ver on entregas for select using (usuario = auth.uid() or es_staff());
drop policy if exists entregas_registrar on entregas;
create policy entregas_registrar on entregas for insert with check (es_equipo() and registrado_por = auth.uid());

-- ───────────── Reportes rápidos ─────────────
create table if not exists public.reportes (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null default auth.uid() references perfiles(id) on delete cascade,
  foto_path text not null,
  tipo_residuo text,
  lat double precision not null,
  lng double precision not null,
  municipio text,
  colonia text,
  cercanos jsonb not null default '[]',
  sin_camion boolean,
  estado text not null default 'pendiente' check (estado in ('pendiente','publicado','atendido','rechazado')),
  respuesta text,
  creado timestamptz not null default now()
);
alter table public.reportes add column if not exists problema text check (problema in ('tiradero','barranca','quema','camion'));
alter table public.reportes add column if not exists autoridad text check (char_length(autoridad) <= 120);
alter table public.reportes add column if not exists folio text check (char_length(folio) <= 40);
alter table reportes enable row level security;
drop policy if exists reportes_ver on reportes;
create policy reportes_ver on reportes for select
  using (usuario = auth.uid() or es_equipo()); -- el público y las instituciones usan reportes_publicos (sin usuario)
drop policy if exists reportes_crear on reportes;
create policy reportes_crear on reportes for insert
  with check (usuario = auth.uid() and estado = 'pendiente');
drop policy if exists reportes_staff on reportes;
create policy reportes_staff on reportes for update using (es_staff());

-- Vista pública sin el id de quien reporta
create or replace view public.reportes_publicos as
  select id, foto_path, tipo_residuo, round(lat::numeric,3)::float8 as lat, round(lng::numeric,3)::float8 as lng,
         municipio, colonia, cercanos, sin_camion, estado, respuesta, creado, problema, autoridad, folio
  from reportes where estado in ('publicado','atendido');

-- ───────────── Haz que pase: propuestas ─────────────
create table if not exists public.propuestas (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references perfiles(id) on delete cascade,
  titulo text not null check (char_length(titulo) between 5 and 120),
  descripcion text not null check (char_length(descripcion) <= 2000),
  categoria text not null check (categoria in ('acopio','tiradero','barranca','contenedor','limpieza','otro')),
  lat double precision not null,
  lng double precision not null,
  municipio text,
  colonia text,
  foto_path text,
  estado text not null default 'pendiente'
    check (estado in ('pendiente','abierta','entregada','aprobada','rechazada','descartada')),
  autoridad text,
  fecha_entrega date,
  acuse_path text,
  respuesta text,
  contacto text,
  creado timestamptz not null default now()
);
alter table propuestas enable row level security;
drop policy if exists propuestas_ver on propuestas;
create policy propuestas_ver on propuestas for select
  using (estado not in ('pendiente','descartada') or autor = auth.uid() or es_staff());
drop policy if exists propuestas_crear on propuestas;
create policy propuestas_crear on propuestas for insert
  with check (autor = auth.uid() and estado = 'pendiente');
drop policy if exists propuestas_editar on propuestas;
create policy propuestas_editar on propuestas for update using (autor = auth.uid() or es_staff());

-- El autor solo puede marcarla como entregada; aprobar/rechazar/responder es del equipo o la institución.
create or replace function public.cuidar_propuesta() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not es_staff() then
    if new.estado is distinct from old.estado
       and not (old.estado in ('abierta','entregada') and new.estado = 'entregada') then
      raise exception 'Solo el equipo puede cambiar ese estado';
    end if;
    if new.respuesta is distinct from old.respuesta then
      raise exception 'Solo la autoridad o el equipo registran la respuesta';
    end if;
    new.autor := old.autor;
    -- Una vez revisada, lo que firmaron los vecinos no cambia.
    if old.estado <> 'pendiente' and (
       new.titulo is distinct from old.titulo or new.descripcion is distinct from old.descripcion
       or new.categoria is distinct from old.categoria or new.lat is distinct from old.lat or new.lng is distinct from old.lng
       or new.municipio is distinct from old.municipio or new.colonia is distinct from old.colonia
       or new.foto_path is distinct from old.foto_path) then
      raise exception 'La propuesta ya no se puede editar: los vecinos firmaron este texto';
    end if;
    -- Fecha, acuse y autoridad solo al marcarla entregada
    if (new.fecha_entrega is distinct from old.fecha_entrega or new.acuse_path is distinct from old.acuse_path
        or new.autoridad is distinct from old.autoridad)
       and not (old.estado = 'abierta' and new.estado = 'entregada') then
      raise exception 'La entrega solo se registra una vez';
    end if;
    if new.fecha_entrega is not null and new.fecha_entrega > current_date then
      raise exception 'La fecha del acuse no puede ser futura';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists cuidar_propuesta on propuestas;
create trigger cuidar_propuesta before update on propuestas
for each row execute function public.cuidar_propuesta();

-- Para políticas de otras tablas: la columna autor no es legible, así que se consulta con permisos del dueño.
create or replace function public.es_autor_de(p_propuesta uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from propuestas where id = p_propuesta and autor = auth.uid())
$$;

-- Nadie lee autor, acuse ni contacto directo de la tabla; la app usa propuestas_publicas.
revoke select on public.propuestas from anon, authenticated;
grant select (id, titulo, descripcion, categoria, lat, lng, municipio, colonia, foto_path, estado,
  autoridad, fecha_entrega, respuesta, creado) on public.propuestas to anon, authenticated;

create or replace view public.propuestas_publicas as
  select id, titulo, descripcion, categoria, lat, lng, municipio, colonia, foto_path, estado,
         autoridad, fecha_entrega, respuesta, creado, (autor = auth.uid()) as soy_autor
  from propuestas
  where estado not in ('pendiente','descartada') or autor = auth.uid() or es_staff();

-- ───────────── Bitácora de evidencia ─────────────
create table if not exists public.bitacora (
  id uuid primary key default gen_random_uuid(),
  propuesta uuid not null references propuestas(id) on delete cascade,
  usuario uuid not null default auth.uid() references perfiles(id) on delete cascade,
  foto_path text not null,
  lat double precision not null,
  lng double precision not null,
  creado timestamptz not null default now()
);
alter table bitacora add column if not exists estado text not null default 'pendiente'
  check (estado in ('pendiente','publicado','rechazado'));
alter table bitacora enable row level security;
drop policy if exists bitacora_ver on bitacora;
create policy bitacora_ver on bitacora for select using (usuario = auth.uid() or es_equipo());
drop policy if exists bitacora_equipo on bitacora;
create policy bitacora_equipo on bitacora for update using (es_equipo());
drop policy if exists bitacora_crear on bitacora;
create policy bitacora_crear on bitacora for insert with check (usuario = auth.uid() and estado = 'pendiente');

create or replace view public.bitacora_publica as
  select b.id, b.propuesta, b.foto_path, b.creado from bitacora b
  join propuestas p on p.id = b.propuesta
  where b.estado = 'publicado' and p.estado not in ('pendiente','descartada');

-- ───────────── Firmas de vecinos (protegidas) ─────────────
create table if not exists public.firmas (
  id uuid primary key default gen_random_uuid(),
  propuesta uuid not null references propuestas(id) on delete cascade,
  usuario uuid not null default auth.uid() references perfiles(id) on delete cascade,
  nombre_completo text not null check (char_length(nombre_completo) between 5 and 120),
  firma_path text not null,
  distancia_m int not null check (distancia_m between 0 and 500),
  mostrar_nombre boolean not null default false,
  creado timestamptz not null default now(),
  unique (propuesta, usuario)
);
alter table firmas enable row level security;
drop policy if exists firmas_ver on firmas;
create policy firmas_ver on firmas for select using (
  usuario = auth.uid() or es_equipo()
  -- El autor solo ve a quien eligió aparecer en el oficio; los demás cuentan como número.
  or (mostrar_nombre and es_autor_de(propuesta))
);
drop policy if exists firmas_crear on firmas;
create policy firmas_crear on firmas for insert with check (
  usuario = auth.uid()
  and exists (select 1 from propuestas p where p.id = propuesta and p.estado in ('abierta','entregada'))
);
drop policy if exists firmas_borrar on firmas;
create policy firmas_borrar on firmas for delete using (usuario = auth.uid());

create or replace view public.conteo_firmas as
  select propuesta, count(*)::int as total from firmas group by propuesta;

-- ───────────── Jornadas de limpieza ─────────────
create table if not exists public.jornadas (
  id uuid primary key default gen_random_uuid(),
  propuesta uuid references propuestas(id) on delete cascade,
  titulo text not null,
  fecha timestamptz not null,
  lugar text,
  lat double precision,
  lng double precision,
  creado_por uuid default auth.uid() references perfiles(id),
  creado timestamptz not null default now()
);
alter table jornadas enable row level security;
drop policy if exists jornadas_ver on jornadas;
create policy jornadas_ver on jornadas for select using (true);
drop policy if exists jornadas_crear on jornadas;
create policy jornadas_crear on jornadas for insert with check (
  es_staff() or (es_autor_de(propuesta) and exists (select 1 from propuestas p where p.id = propuesta and p.estado <> 'pendiente'))
);
drop policy if exists jornadas_equipo on jornadas;
create policy jornadas_equipo on jornadas for delete using (es_equipo() or creado_por = auth.uid());

create table if not exists public.asistentes (
  jornada uuid not null references jornadas(id) on delete cascade,
  usuario uuid not null default auth.uid() references perfiles(id) on delete cascade,
  primary key (jornada, usuario)
);
alter table asistentes enable row level security;
drop policy if exists asistentes_ver on asistentes;
create policy asistentes_ver on asistentes for select using (usuario = auth.uid() or es_equipo());
create or replace view public.conteo_asistentes as select jornada, count(*)::int as total from asistentes group by jornada;
drop policy if exists asistentes_yo on asistentes;
create policy asistentes_yo on asistentes for insert with check (usuario = auth.uid());
drop policy if exists asistentes_quitar on asistentes;
create policy asistentes_quitar on asistentes for delete using (usuario = auth.uid());

-- ───────────── Días de recolección (los registran los vecinos) ─────────────
create table if not exists public.dias_recoleccion (
  municipio text not null,
  colonia text not null,
  dias int[] not null check (dias <@ array[0,1,2,3,4,5,6]),
  actualizado_por uuid default auth.uid(),
  actualizado timestamptz not null default now(),
  primary key (municipio, colonia)
);
alter table dias_recoleccion enable row level security;
drop policy if exists dias_ver on dias_recoleccion;
create policy dias_ver on dias_recoleccion for select using (true);
drop policy if exists dias_crear on dias_recoleccion;
create policy dias_crear on dias_recoleccion for insert with check (auth.uid() is not null);
drop policy if exists dias_editar on dias_recoleccion;
create policy dias_editar on dias_recoleccion for update using (auth.uid() is not null);

-- ───────────── Premios y canjes ─────────────
create table if not exists public.premios (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text,
  costo_puntos int not null check (costo_puntos >= 0),
  tipo text not null check (tipo in ('accesorio','codigo','constancia','rifa')),
  codigo text,
  accesorio text,
  vigente boolean not null default true,
  creado timestamptz not null default now()
);
alter table premios enable row level security;
drop policy if exists premios_ver on premios;
-- La tabla guarda los códigos: el público ve premios_lista (sin código); los códigos solo salen al canjear.
create policy premios_ver on premios for select using (es_equipo());
drop policy if exists premios_equipo on premios;
create policy premios_equipo on premios for all using (es_equipo()) with check (es_equipo());

-- El código del premio no se muestra en la lista: solo se revela al canjear.
create or replace view public.premios_lista as
  select id, titulo, descripcion, costo_puntos, tipo, accesorio from premios where vigente;

create table if not exists public.canjes (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null references perfiles(id) on delete cascade,
  premio uuid not null references premios(id),
  costo int not null,
  creado timestamptz not null default now()
);
alter table canjes enable row level security;
drop policy if exists canjes_ver on canjes;
create policy canjes_ver on canjes for select using (usuario = auth.uid() or es_staff());

create or replace function public.mis_puntos() returns int
language sql stable security definer set search_path = public as $$
  select greatest(0,
    coalesce((select floor(sum(kilos) * 10) from entregas where usuario = auth.uid()), 0)::int
    - coalesce((select sum(costo) from canjes where usuario = auth.uid()), 0)::int)
$$;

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

create or replace view public.mis_canjes as
  select c.id, c.creado, p.titulo, p.tipo, p.codigo from canjes c join premios p on p.id = c.premio
  where c.usuario = auth.uid();

-- ───────────── Totales ─────────────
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

create or replace view public.tablero as
  with m as (
    select coalesce(municipio,'Sin municipio') as municipio from reportes where estado in ('publicado','atendido')
    union select coalesce(municipio,'Sin municipio') from propuestas where estado not in ('pendiente','descartada')
  )
  select m.municipio,
    (select count(*) from reportes r where coalesce(r.municipio,'Sin municipio') = m.municipio and r.estado in ('publicado','atendido'))::int as reportes,
    (select count(*) from reportes r where coalesce(r.municipio,'Sin municipio') = m.municipio and r.estado = 'atendido')::int as atendidos,
    (select count(*) from propuestas p where coalesce(p.municipio,'Sin municipio') = m.municipio and p.estado in ('abierta','entregada'))::int as propuestas_abiertas,
    (select greatest(0, max(current_date - p.fecha_entrega)) from propuestas p
       where coalesce(p.municipio,'Sin municipio') = m.municipio and p.estado = 'entregada' and p.fecha_entrega is not null)::int as max_dias_sin_respuesta
  from m;

create or replace view public.kilos_totales as
  select coalesce(sum(kilos),0)::float8 as kilos, count(distinct usuario)::int as personas from entregas;

-- ───────────── Fotos ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 3145728, array['image/jpeg','image/png'])
on conflict (id) do nothing;

drop policy if exists fotos_subir on storage.objects;
create policy fotos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
-- Sin política de lectura: las fotos se ven por su URL pública (ruta aleatoria) pero nadie puede listar el bucket.
drop policy if exists fotos_ver on storage.objects;

-- ───────────── Uso de la IA (límite diario por persona) ─────────────
create table if not exists public.uso_ia (
  usuario uuid not null references perfiles(id) on delete cascade,
  dia date not null default current_date,
  n int not null default 0,
  primary key (usuario, dia)
);
alter table uso_ia enable row level security;
create or replace function public.contar_ia() returns int
language plpgsql security definer set search_path = public as $$
declare total int;
begin
  if auth.uid() is null then raise exception 'Necesitas una cuenta'; end if;
  insert into uso_ia (usuario, n) values (auth.uid(), 1)
    on conflict (usuario, dia) do update set n = uso_ia.n + 1
    returning n into total;
  return total;
end $$;

-- Las vistas públicas leen con los permisos del dueño (agregados sin datos personales)
grant select on public.reportes_publicos, public.conteo_firmas, public.tablero, public.kilos_totales,
  public.bitacora_publica, public.premios_lista, public.mis_totales, public.propuestas_publicas, public.mis_canjes, public.conteo_asistentes to anon, authenticated;
grant execute on function public.canjear(uuid), public.mis_puntos(), public.contar_ia(), public.dar_de_comer() to authenticated;
