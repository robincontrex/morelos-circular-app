-- Datos iniciales (reales o marcados "por confirmar"). Sin reportes, firmas ni entregas inventadas.
insert into puntos_acopio (nombre, lat, lng, recibe, horario, tipo, programa, direccion, por_confirmar) values
  ('Unidad Universitaria de Acopio de Residuos (UAEM)', 18.9813, -99.2362,
   array['PET','papel y cartón','vidrio','aluminio','plásticos 2 y 4'],
   'Lunes a viernes, 9:00 a 16:00', 'fijo', 'Coordinación de Desarrollo Sustentable UAEM',
   'Campus Chamilpa, Cuernavaca', false),
  ('Planta Universitaria de Compostaje (UAEM)', 18.9849, -99.2366,
   array['orgánicos (podas, frutas y verduras)'], 'Lunes a viernes 8:00 a 20:00, sábado 8:00 a 14:00', 'fijo',
   'Coordinación de Desarrollo Sustentable UAEM', 'Campus Chamilpa, Cuernavaca', false);

insert into puntos_acopio (nombre, lat, lng, recibe, horario, tipo, fecha_inicio, fecha_fin, programa, direccion, por_confirmar) values
  ('Reciclatrón Parque Chapultepec (mayo 2026)', 18.9196, -99.2149,
   array['electrónicos','PET','papel','vidrio'], 'Fines de semana 11:00 a 17:00 (sábados más corto)', 'evento',
   '2026-05-01', '2026-05-31', 'Reciclatrón · Secretaría de Desarrollo Sustentable', 'Parque Estatal Barranca de Chapultepec, Cuernavaca', false);

-- Centros verificados con el catálogo de salidas sustentables de la UNAM Campus Morelos (marzo 2025)
insert into puntos_acopio (nombre, lat, lng, recibe, horario, tipo, programa, direccion, por_confirmar) values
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
   'Primer y tercer domingo de cada mes', 'fijo', 'Fuente: catálogo UNAM Campus Morelos (mar 2025)', 'Parque Chapultepec, Cuernavaca', false);

insert into premios (titulo, descripcion, costo_puntos, tipo, accesorio) values
  ('Gorrito de bugambilia', 'Un gorrito de flores para tu guardián.', 50, 'accesorio', 'gorro'),
  ('Lentes de sol', 'Tu guardián se ve más cool.', 80, 'accesorio', 'lentes'),
  ('Bufanda verde', 'Para las mañanas frías de Cuernavaca.', 120, 'accesorio', 'bufanda'),
  ('Capa de guardián', 'Para quien ya protege su barranca.', 250, 'accesorio', 'capa'),
  ('Paliacate', 'Un paliacate verde bosque.', 60, 'accesorio', 'paliacate'),
  ('Sombrero de paja', 'Para los días de sol en Cuernavaca.', 100, 'accesorio', 'sombrero'),
  ('Mochila de reciclaje', 'Para cargar las botellas al acopio.', 150, 'accesorio', 'mochila');

insert into premios (titulo, descripcion, costo_puntos, tipo) values
  ('Constancia de participación Morelos Circular', 'El equipo te entrega una constancia por tu participación ciudadana. Muéstrala en el panel del equipo.', 400, 'constancia');
