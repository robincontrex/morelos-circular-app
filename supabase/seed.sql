-- Datos iniciales (reales o marcados "por confirmar"). Sin reportes, firmas ni entregas inventadas.
insert into puntos_acopio (nombre, lat, lng, recibe, horario, tipo, programa, direccion, por_confirmar) values
  ('Unidad Universitaria de Acopio de Residuos (UAEM)', 18.9813, -99.2362,
   array['PET','papel y cartón','vidrio','aluminio','plásticos 2 y 4'],
   'Lunes a viernes, 9:00 a 16:00', 'fijo', 'Coordinación de Desarrollo Sustentable UAEM',
   'Campus Chamilpa, Cuernavaca', true),
  ('Planta Universitaria de Compostaje (UAEM)', 18.9795, -99.2390,
   array['orgánicos (podas, frutas y verduras)'], 'Lunes a viernes 8:00 a 20:00, sábado 8:00 a 14:00', 'fijo',
   'Coordinación de Desarrollo Sustentable UAEM', 'Campus Chamilpa, Cuernavaca', true);

insert into puntos_acopio (nombre, lat, lng, recibe, horario, tipo, fecha_inicio, fecha_fin, programa, direccion, por_confirmar) values
  ('Reciclatrón Parque Chapultepec (mayo 2026)', 18.9196, -99.2149,
   array['electrónicos','PET','papel','vidrio'], 'Fines de semana 11:00 a 17:00 (sábados más corto)', 'evento',
   '2026-05-01', '2026-05-31', 'Reciclatrón · Secretaría de Desarrollo Sustentable', 'Parque Estatal Barranca de Chapultepec, Cuernavaca', true);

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
