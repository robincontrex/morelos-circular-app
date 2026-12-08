// Prueba de permisos (RLS) con PGlite: npm i -D @electric-sql/pglite y luego
// node supabase/prueba-permisos.mjs supabase/schema.sql supabase/seed.sql
import { PGlite } from '@electric-sql/pglite'
import fs from 'fs'
const db = new PGlite()
await db.exec(`create role anon; create role authenticated;
create schema auth; create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true),'')::uuid $$;
grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
create schema storage; create table storage.buckets(id text primary key, name text, public bool, file_size_limit int, allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text);
create or replace function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name,'/') $$;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;`)
await db.exec(fs.readFileSync(process.argv[2],'utf8').replace('create extension if not exists pgcrypto;',''))
await db.exec(fs.readFileSync(process.argv[3],'utf8'))
const A='00000000-0000-0000-0000-00000000000a', B='00000000-0000-0000-0000-00000000000b', E='00000000-0000-0000-0000-00000000000e'
await db.exec(`insert into auth.users(id,email) values ('${A}','a@x.com'),('${B}','b@x.com'),('${E}','e@x.com'); update perfiles set rol='equipo' where id='${E}';`)
const como = async (uid, sql) => { try { await db.exec(`set role authenticated; select set_config('test.uid','${uid}',false);`); const r = await db.query(sql); await db.exec('reset role'); return r.rows } catch (e) { await db.exec('reset role'); return 'ERR: ' + e.message } }
const ok = (n, c) => console.log((c ? 'PASS ' : 'FAIL ') + n)
const ver = async (uid, sql) => console.log('   ', JSON.stringify(await como(uid, sql)).slice(0,200))
let r = await como(A, `insert into propuestas(titulo,descripcion,categoria,lat,lng) values ('Contenedor nuevo','x','tiradero',18.9,-99.2) returning id`)
const P = r[0].id
ok('autor lee su propuesta pendiente en la vista', (await como(A, `select soy_autor from propuestas_publicas where id='${P}'`))[0]?.soy_autor === true)
ok('nadie lee autor de la tabla', String(await como(B, `select autor from propuestas`)).startsWith('ERR'))
ok('B no ve pendiente', (await como(B, `select id from propuestas_publicas`)).length === 0)
ok('equipo aprueba', !String(await como(E, `update propuestas set estado='abierta' where id='${P}'`)).startsWith('ERR'))
await ver(E, `select estado from propuestas where id='${P}'`); await ver(A, `update propuestas set titulo='Otra cosa distinta' where id='${P}' returning id`)
ok('autor no edita título ya abierta', String(await como(A, `update propuestas set titulo='Otra cosa distinta' where id='${P}'`)).startsWith('ERR'))
ok('fecha futura rechazada', String(await como(A, `update propuestas set estado='entregada', fecha_entrega=current_date+5 where id='${P}'`)).startsWith('ERR'))
await ver(B, `insert into firmas(propuesta,nombre_completo,firma_path,distancia_m) values ('${P}','Bea Ruiz Gómez','${B}/firmas/9.png',100) returning id`)
await como(B, `insert into firmas(propuesta,nombre_completo,firma_path,distancia_m) values ('${P}','Bea Ruiz Gómez','${B}/firmas/1.png',100)`)
ok('autor no ve firma anónima', (await como(A, `select * from firmas`)).length === 0)
ok('equipo ve firma', (await como(E, `select * from firmas`)).length === 1)
ok('autor entrega bien', !String(await como(A, `update propuestas set estado='entregada', fecha_entrega=current_date-3, autoridad='Ayto' where id='${P}'`)).startsWith('ERR'))
ok('segunda entrega bloqueada', String(await como(A, `update propuestas set fecha_entrega=current_date-1 where id='${P}'`)).startsWith('ERR'))
await como(B, `insert into bitacora(propuesta,foto_path,lat,lng) values ('${P}','${B}/bitacora/1.jpg',18.9,-99.2)`)
ok('bitácora no pública sin moderar', (await como(A, `select * from bitacora_publica`)).length === 0)
ok('A no lee bitácora cruda de B', (await como(A, `select * from bitacora`)).length === 0)
await como(E, `update bitacora set estado='publicado'`)
ok('bitácora pública tras moderar', (await como(A, `select * from bitacora_publica`)).length === 1)
await como(A, `update perfiles set accesorios='{capa}' where id='${A}'`)
ok('no se regala accesorios', (await como(A, `select accesorios from perfiles where id='${A}'`))[0].accesorios.length === 0)
await como(E, `insert into entregas(usuario,kilos,registrado_por) values ('${A}',10,'${E}')`)
const gorro = (await db.query(`select id from premios where accesorio='gorro'`)).rows[0].id
const c = await como(A, `select canjear('${gorro}') as r`)
ok('canjear accesorio', (await como(A, `select accesorios from perfiles where id='${A}'`))[0].accesorios.includes('gorro'))
ok('mis_canjes', (await como(A, `select * from mis_canjes`)).length === 1)
ok('contar_ia 1 y 2', (await como(A, `select contar_ia() n`))[0].n === 1 && (await como(A, `select contar_ia() n`))[0].n === 2)
ok('B no ve perfiles ajenos', (await como(B, `select * from perfiles`)).length === 1)
ok('tablero no negativo', (await como(B, `select max_dias_sin_respuesta from tablero`))[0].max_dias_sin_respuesta >= 0)
ok('anon no lee premios con código', (await como('', `select * from premios`)).length === 0)
ok('A no se sube a equipo', (await como(A, `update perfiles set rol='equipo' where id='${A}' returning rol`))[0]?.rol === 'usuario')
// ── Bugui: ropa puesta y comidas ──
ok('canje pone el accesorio', (await como(A, `select puesto from perfiles where id='${A}'`))[0]?.puesto?.includes('gorro'))
await como(A, `update perfiles set puesto = array['gorro','capa'] where id='${A}'`)
ok('no se pone lo que no tiene', JSON.stringify((await como(A, `select puesto from perfiles where id='${A}'`))[0]?.puesto) === '["gorro"]')
ok('se quita la ropa', (await como(A, `update perfiles set puesto = '{}' where id='${A}' returning puesto`))[0]?.puesto?.length === 0)
ok('anon no come', String(await como('', `select dar_de_comer()`)).startsWith('ERR'))
ok('primera comida deja 4', (await como(B, `select dar_de_comer() n`))[0]?.n === 4)
for (let i = 0; i < 4; i++) await como(B, `select dar_de_comer()`)
ok('sexta comida rechazada', String(await como(B, `select dar_de_comer()`)).includes('comió mucho'))
ok('no inserta comidas directo', String(await como(B, `insert into comidas(usuario) values ('${B}')`)).startsWith('ERR'))
ok('A no ve comidas de B', (await como(A, `select * from comidas`)).length === 0)
ok('comer cuenta como actividad', (await como(B, `select ultima_actividad from mis_totales`))[0]?.ultima_actividad != null)
ok('comer no da puntos', (await como(B, `select mis_puntos() n`))[0]?.n === 0)
// ── Reporte con problema, autoridad y folio ──
ok('reporte con folio', (await como(A, `insert into reportes(foto_path,lat,lng,problema,autoridad,folio) values ('x',18.9,-99.2,'barranca','PROPAEM','F-123') returning folio`))[0]?.folio === 'F-123')
ok('folio largo rechazado', String(await como(A, `insert into reportes(foto_path,lat,lng,folio) values ('x',18.9,-99.2,'${'9'.repeat(41)}')`)).startsWith('ERR'))
ok('problema inventado rechazado', String(await como(A, `insert into reportes(foto_path,lat,lng,problema) values ('x',18.9,-99.2,'otro')`)).startsWith('ERR'))
ok('B no ve el folio de A', (await como(B, `select folio from reportes where folio='F-123'`)).length === 0)
