-- Reporte más completo: qué tipo de problema es, a quién le toca y el folio que dio la autoridad.
alter table public.reportes add column if not exists problema text check (problema in ('tiradero','barranca','quema','camion'));
alter table public.reportes add column if not exists autoridad text check (char_length(autoridad) <= 120);
alter table public.reportes add column if not exists folio text check (char_length(folio) <= 40);

create or replace view public.reportes_publicos as
  select id, foto_path, tipo_residuo, round(lat::numeric,3)::float8 as lat, round(lng::numeric,3)::float8 as lng,
         municipio, colonia, cercanos, sin_camion, estado, respuesta, creado, problema, autoridad, folio
  from reportes where estado in ('publicado','atendido');
grant select on public.reportes_publicos to anon, authenticated;
