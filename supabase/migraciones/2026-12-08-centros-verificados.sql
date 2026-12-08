-- 2026-12-08: centros de acopio verificados (catálogo UNAM Campus Morelos, mar 2025) y quitar 'por confirmar'
update puntos_acopio set por_confirmar = false where nombre in ('Unidad Universitaria de Acopio de Residuos (UAEM)','Planta Universitaria de Compostaje (UAEM)','Reciclatrón Parque Chapultepec (mayo 2026)');
update puntos_acopio set lat = 18.9849, lng = -99.2366 where nombre = 'Planta Universitaria de Compostaje (UAEM)';
insert into puntos_acopio (nombre, lat, lng, recibe, horario, tipo, programa, direccion, por_confirmar)
select * from (values
  ('Centro de Acopio Atlacomulco (Nosotros Reciclamos)', 18.9181, -99.2263,
   array['PET y plásticos 2, 4 y 5','papel y cartón','Tetra Pak','latas y metales','vidrio','pilas','electrónicos'],
   null, 'fijo', 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)', 'Av. Atlacomulco 76, Acapantzingo, Cuernavaca', false),
  ('Centro de Acopio Lomas de Cortés (Nosotros Reciclamos)', 18.9549, -99.2168,
   array['PET y plásticos 2, 4 y 5','papel y cartón','Tetra Pak','latas y metales','vidrio','pilas','electrónicos'],
   null, 'fijo', 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)', 'Av. México 13, Ahuehuetitla, Cuernavaca', false),
  ('Centro de Acopio Lomas de Ahuatlán (Nosotros Reciclamos)', 18.9543, -99.2566,
   array['PET y plásticos 2, 4 y 5','papel y cartón','Tetra Pak','latas y metales','vidrio','pilas','electrónicos'],
   null, 'fijo', 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)', 'C. Las Ánimas s/n, junto a SAPAC, Lomas de Ahuatlán, Cuernavaca', false),
  ('Centro de Acopio Loma Verde (Nosotros Reciclamos)', 18.9579, -99.2124,
   array['PET y plásticos 2, 4 y 5','papel y cartón','Tetra Pak','latas y metales','vidrio','pilas','electrónicos'],
   null, 'fijo', 'Nosotros Reciclamos A.C. · fuente: catálogo UNAM Campus Morelos (mar 2025)', 'C. Primavera esq. Cenzontle, Loma Verde, Cuernavaca', false),
  ('Reciclamanía · Walmart Express Río Mayo', 18.9352, -99.2076,
   array['PET y plásticos 2, 4 y 5','bolsas','cápsulas de café','papel y cartón','Tetra Pak','aluminio y hojalata','vidrio'],
   'Horario de la tienda', 'tienda', 'Walmart Reciclamanía · fuente: catálogo UNAM Campus Morelos (mar 2025)', 'Av. Río Mayo 1209, Vista Hermosa, Cuernavaca', false),
  ('Reciclaje El Fénix (Jiutepec)', 18.908, -99.1685,
   array['PET y plásticos 2, 4 y 5','papel y cartón','latas y metales','vidrio','pilas','electrónicos'],
   null, 'fijo', 'Fuente: catálogo UNAM Campus Morelos (mar 2025)', 'C. Mirador 6, Pedregal de Tejalpa, Jiutepec', false),
  ('Centro de Compostaje ECCACIV (Jiutepec)', 18.862, -99.1745,
   array['orgánicos de jardinería (podas, hojas, pasto)'],
   'Lunes a viernes 8:00 a 16:00, sábado 8:00 a 13:00', 'fijo', 'Fuente: catálogo UNAM Campus Morelos (mar 2025)', 'Orquídeas 24, El Campanario, Jiutepec', false),
  ('Mercadito Verde de Morelos (aceite de cocina)', 18.9205, -99.2155,
   array['aceite de cocina usado (en botella cerrada)'],
   'Primer y tercer domingo de cada mes', 'fijo', 'Fuente: catálogo UNAM Campus Morelos (mar 2025)', 'Parque Chapultepec, Cuernavaca', false)
) as v(nombre, lat, lng, recibe, horario, tipo, programa, direccion, por_confirmar)
where not exists (select 1 from puntos_acopio p where p.nombre = v.nombre);
