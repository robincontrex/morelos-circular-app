# Bugui animado (parte 1: dentro de la app) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bugui se ve como el dibujo de la campaña, está animado, se viste desde un clóset y come cuando la persona separa bien o participa.

**Architecture:** Lógica pura en `src/logic/` (hambre, juego) probada con Vitest; el SVG de `Mascota.tsx` se reescribe por capas animadas con CSS; el esquema agrega `perfiles.puesto`, la tabla `comidas` y `dar_de_comer()`, probado con PGlite y aplicado en Supabase con una migración idempotente. El widget de Android es otro plan (parte 2).

**Tech Stack:** Vite 8, React 19, TypeScript, Vitest + jsdom, Supabase (Postgres + RLS), PGlite.

**Spec:** `docs/superpowers/specs/2026-12-08-bugui-animado-widget-design.md`

## Global Constraints

- No cambiar el estilo: `theme.css` (fondo #f2f5ee, lima #a8d04a, negro #141414, menta, lavanda, crema), Poppins, tarjetas redondeadas.
- Colores de Bugui (del PNG de campaña): cuerpo menta (#CFF5E7 → #8FDCC2), contorno claro, tapa lima #B6E36A con rayas #6FAE3A y borde #10241A, flor rosa #E8457F con centro #FFE9A8, ojos negros #0B140E con brillo blanco, chapitas #F4A3B5, boca #0B140E con lengua #F27BA0, cinturón #1F6B45 con borde lima y hoja #B6E36A.
- Comer no da puntos. Los puntos siguen saliendo solo de `entregas`.
- Límite del minijuego: 5 comidas por persona por día (zona horaria del servidor).
- Hambre: `+25` por cada 24 h desde la última actividad, tope 100, piso 0; sin datos = 50. Feliz 0–39, normal 40–69, triste ≥70.
- `prefers-reduced-motion: reduce` apaga todas las animaciones de Bugui.
- Los textos en español de México, sin signos de exclamación invertidos de más ni emojis nuevos.
- Toda pantalla nueva funciona sin cuenta (sin guardar) y sin Supabase configurado.

## Review Focus

1. Persona sin cuenta abre Inicio: el minijuego funciona, Bugui come en pantalla, no hay llamadas que fallen ni errores en consola.
2. Persona que ya canjeó accesorios antes de esta versión: sigue viendo su ropa (la migración copia `accesorios` a `puesto`).
3. Persona intenta ponerse un accesorio que no tiene (editando la petición): el trigger lo recorta.
4. Sexta comida del día: el servidor la rechaza y la app muestra "Bugui ya comió mucho hoy" sin romperse.
5. Bugui pequeño (tam 80 en DondeVa) y grande (170 en Wrapped, que se exporta a imagen con `animar={false}`): se ve bien y la exportación no sale a media animación.

---

### Task 1: Hambre en lugar de ánimo por días

**Files:**
- Modify: `src/logic/mascota.ts`
- Test: `src/logic/mascota.test.ts`

**Interfaces:**
- Produces: `hambreDesde(iso: string | null | undefined, hoy: Date): number`, `animoDeHambre(h: number): Animo`, `fraseMascota(animo: Animo, nombre?: string | null): string` (la triste habla de hambre). Se elimina `animoMascota`.

- [ ] **Step 1: Tests que fallan** (reemplazan el test 'ánimo por días sin actividad')

```ts
test('hambre sube 25 por día', () => {
  const hoy = new Date('2026-12-08T12:00:00Z')
  expect(hambreDesde('2026-12-08T12:00:00Z', hoy)).toBe(0)
  expect(hambreDesde('2026-12-07T12:00:00Z', hoy)).toBe(25)
  expect(hambreDesde('2026-12-06T00:00:00Z', hoy)).toBe(63)
  expect(hambreDesde('2026-11-01T00:00:00Z', hoy)).toBe(100)
  expect(hambreDesde(null, hoy)).toBe(50)
  expect(hambreDesde('2026-12-09T00:00:00Z', hoy)).toBe(0)
})
test('ánimo sale del hambre', () => {
  expect(animoDeHambre(0)).toBe('feliz')
  expect(animoDeHambre(39)).toBe('feliz')
  expect(animoDeHambre(40)).toBe('normal')
  expect(animoDeHambre(69)).toBe('normal')
  expect(animoDeHambre(70)).toBe('triste')
})
test('frase triste habla de hambre', () => {
  expect(fraseMascota('triste', 'Ana')).toMatch(/hambre/i)
  expect(fraseMascota('triste', 'Ana')).toMatch(/Ana/)
})
```

- [ ] **Step 2:** `npx vitest run src/logic/mascota.test.ts` → FAIL (`hambreDesde` no existe).
- [ ] **Step 3:** Implementar. `hambreDesde` = `Math.round(horas * 25 / 24)` acotado a [0, 100]; fecha inválida o null → 50. Quitar `animoMascota` y cambiar sus usos en `Inicio.tsx` y `MiImpacto.tsx` por `animoDeHambre(hambreDesde(totales.ultima_actividad, hoy))`. Frase triste: "Tengo hambre{quien}… ¿me das algo de comer? Separa un residuo conmigo."
- [ ] **Step 4:** `npx vitest run` → PASS; `npx tsc -b` sin errores.
- [ ] **Step 5:** Commit `feat: hambre de Bugui reemplaza el ánimo por días`.

### Task 2: Lógica del minijuego "Dale de comer a Bugui"

**Files:**
- Create: `src/logic/comer.ts`, `src/logic/comer.test.ts`

**Interfaces:**
- Consumes: `RESIDUOS`, `Residuo` (`src/data/residuos.ts`); `bote`, `Bote`, `Contexto`, `CATEGORIAS` (`src/logic/clasificar.ts`).
- Produces: `botesDelJuego(ctx: Contexto): Bote[]` (sin repetir color, en orden de `CATEGORIAS`), `residuoAlAzar(azar: () => number, anterior?: string): Residuo` (no repite el nombre anterior), `acierta(r: Residuo, elegido: Bote, ctx: Contexto): boolean`.

- [ ] **Step 1: Tests que fallan**

```ts
test('UAEM tiene 6 opciones (5 colores y especial)', () => {
  expect(botesDelJuego({ uaem: true }).map((b) => b.color)).toEqual(['verde', 'amarillo', 'blanco', 'azul', 'gris', 'morado'])
})
test('municipio junta reciclables en un solo bote', () => {
  expect(botesDelJuego({ uaem: false }).map((b) => b.color)).toEqual(['verde', 'azul', 'gris', 'morado'])
})
test('acierta compara por color del bote', () => {
  const lata = RESIDUOS.find((r) => r.nombre === 'Lata de refresco')!
  expect(acierta(lata, bote('valorizable', { uaem: true }), { uaem: true })).toBe(true)
  expect(acierta(lata, bote('pet', { uaem: true }), { uaem: true })).toBe(false)
  expect(acierta(lata, bote('pet', { uaem: false }), { uaem: false })).toBe(true)
})
test('no repite el residuo anterior', () => {
  const primero = residuoAlAzar(() => 0)
  expect(residuoAlAzar(() => 0, primero.nombre).nombre).not.toBe(primero.nombre)
})
```

- [ ] **Step 2:** `npx vitest run src/logic/comer.test.ts` → FAIL.
- [ ] **Step 3:** Implementar en `src/logic/comer.ts`.
- [ ] **Step 4:** `npx vitest run` → PASS.
- [ ] **Step 5:** Commit `feat: lógica del juego de alimentar a Bugui`.

### Task 3: Esquema — puesto, comidas, dar_de_comer

**Files:**
- Modify: `supabase/schema.sql`, `supabase/seed.sql`, `supabase/prueba-permisos.mjs`
- Create: `supabase/migraciones/2026-12-08-bugui.sql` (idempotente: `add column if not exists`, `create table if not exists`, `create or replace`, `drop policy if exists` antes de `create policy`, `on conflict do nothing` en premios)

**Interfaces:**
- Produces:
  - `perfiles.puesto text[] not null default '{}'`. En `cuidar_perfil` (trigger existente): `new.puesto := array(select unnest(new.puesto) intersect select unnest(new.accesorios))`, después de la regla que protege `accesorios`.
  - `canjear()`: al dar un accesorio, también lo agrega a `puesto`.
  - Migración: `update perfiles set puesto = accesorios where puesto = '{}' and accesorios <> '{}'` (dentro de la migración, con `set_config('mc.canje','1',true)` no hace falta porque `accesorios` no cambia).
  - `comidas (id bigserial pk, usuario uuid not null default auth.uid() references perfiles on delete cascade, creado timestamptz not null default now(), motivo text not null default 'juego' check (motivo in ('juego')))` con RLS: select e insert solo propias; sin update ni delete.
  - `dar_de_comer() returns int` security definer: sin cuenta → excepción 'Necesitas una cuenta'; cuenta las comidas de hoy (`creado >= date_trunc('day', now())`); si ya hay 5 → excepción 'Bugui ya comió mucho hoy'; si no, inserta y devuelve cuántas quedan hoy. Insert directo a `comidas` revocado para `authenticated` (solo por la función). `grant execute ... to authenticated`.
  - `mis_totales.ultima_actividad` incluye `union all select creado from comidas where usuario = auth.uid()`.
  - Seed y migración: premios accesorio nuevos `('Sombrero de paja', 'Para los días de sol en Cuernavaca.', 100, 'accesorio', 'sombrero')`, `('Paliacate', 'Un paliacate verde bosque.', 60, 'accesorio', 'paliacate')`, `('Mochila de reciclaje', 'Para cargar las botellas al acopio.', 150, 'accesorio', 'mochila')`.

- [ ] **Step 1: Checks que fallan** al final de `prueba-permisos.mjs`:

```js
ok('canje pone el accesorio', (await como(A, `select puesto from perfiles where id='${A}'`))[0].puesto.includes('gorro'))
await como(A, `update perfiles set puesto = array['gorro','capa'] where id='${A}'`)
ok('no se pone lo que no tiene', JSON.stringify((await como(A, `select puesto from perfiles where id='${A}'`))[0].puesto) === '["gorro"]')
ok('se quita la ropa', (await como(A, `update perfiles set puesto = '{}' where id='${A}' returning puesto`))[0].puesto.length === 0)
ok('anon no come', String(await como('', `select dar_de_comer()`)).startsWith('ERR'))
ok('primera comida deja 4', (await como(B, `select dar_de_comer() n`))[0].n === 4)
for (let i = 0; i < 4; i++) await como(B, `select dar_de_comer()`)
ok('sexta comida rechazada', String(await como(B, `select dar_de_comer()`)).includes('comió mucho'))
ok('no inserta comidas directo', String(await como(B, `insert into comidas(usuario) values ('${B}')`)).startsWith('ERR'))
ok('A no ve comidas de B', (await como(A, `select * from comidas`)).length === 0)
ok('comer cuenta como actividad', (await como(B, `select ultima_actividad from mis_totales`))[0].ultima_actividad != null)
ok('comer no da puntos', (await como(B, `select mis_puntos() n`))[0].n === 0)
```

- [ ] **Step 2:** `node supabase/prueba-permisos.mjs supabase/schema.sql supabase/seed.sql` → los nuevos dan FAIL o ERR.
- [ ] **Step 3:** Implementar en `schema.sql` y `seed.sql`; escribir la migración con lo mismo de forma idempotente.
- [ ] **Step 4:** Correr la prueba → todo PASS (los 21 de antes y los 11 nuevos). Verificar que la migración también corre sobre un esquema viejo: en PGlite, cargar `git show HEAD~N:supabase/schema.sql` (el de antes de esta tarea) + seed, luego la migración dos veces seguidas, sin error.
- [ ] **Step 5:** `src/lib/auth.tsx`: `Perfil` agrega `puesto: string[]`. Commit `feat: clóset y comidas de Bugui en la base`.

### Task 4: Bugui nuevo, por capas y animado

**Files:**
- Modify: `src/components/Mascota.tsx`, `src/theme.css` (keyframes y clases `.bugui-*`)
- Test: `src/components/Mascota.test.tsx`

**Interfaces:**
- Produces: `Mascota` con props `{ etapa?, animo?, pose?: 'normal'|'saludo'|'megafono', accesorios?: string[], tam?, animar?, accion?: 'nada'|'come'|'salta'|'saluda'|'niega', hambre?: number }`. `accesorios` sigue siendo "lo que trae puesto". Capas con `data-capa="cuerpo|cinturon|ojos|parpados|boca|brazo-izq|brazo-der|tapa|flor|chapitas|sombra"` y una por accesorio `data-accesorio="gorro|lentes|bufanda|capa|sombrero|paliacate|mochila"`. Clase raíz `bugui` + `bugui-anima` si `animar`, + `bugui-<accion>` si hay acción; `onAnimationEnd` de la acción llama `onAccionTermina?: () => void` (prop nueva).

- [ ] **Step 1: Tests que fallan** (render con `react-dom/client` en jsdom, como los otros tests de componentes del repo si existen; si no, `createRoot` en un `div`):

```tsx
test('dibuja solo los accesorios puestos', () => { /* accesorios=['lentes','mochila'] → existen [data-accesorio=lentes] y [data-accesorio=mochila], no existe [data-accesorio=gorro] */ })
test('etapa 0 ya trae la flor de campaña', () => { /* etapa=0 → existe [data-capa=flor] */ })
test('acción come pone la clase', () => { /* accion='come' → svg.classList contiene 'bugui-come' */ })
test('sin animar no lleva clases de animación', () => { /* animar=false → no contiene 'bugui-anima' */ })
test('hambre alta pone cara triste', () => { /* hambre=80 → [data-capa=boca] tiene data-forma="triste" */ })
```

- [ ] **Step 2:** `npx vitest run src/components/Mascota.test.tsx` → FAIL.
- [ ] **Step 3:** Reescribir el SVG con los colores de Global Constraints, imitando el PNG: cuerpo de gota/botella con costillas verticales suaves, cuello corto, tapa inclinada con rayas, flor de 3 pétalos arriba a la derecha de la tapa, brazos levantados en "saludo". Etapas: 0 = flor de campaña; 1 = + hoja; 2 = + segunda hoja; 3 = + segunda flor; 4 = corona de 3 flores. Accesorios nuevos dibujados encima (sombrero de paja ancho, paliacate al cuello, mochila detrás asomando por un lado). Keyframes en `theme.css`: `bugui-flota` (3 s, ±4 px), `bugui-parpadea` (párpados, cada 4 s), `bugui-flor` (±6°, 2.5 s, origen en el tallo), `bugui-saluda` (brazo der ±18°), `bugui-come` (boca abre/cierra ×3 y escala Y 0.94, 0.9 s), `bugui-salta` (−18 px, 0.6 s), `bugui-niega` (rotación ±6° ×2, 0.6 s). `@media (prefers-reduced-motion: reduce) { .bugui * { animation: none !important } }`. `hambre` ≥70 fuerza cara triste aunque `animo` diga otra cosa.
- [ ] **Step 4:** `npx vitest run` y `npx tsc -b` → PASS. Revisar en el navegador (localhost:5174) Inicio, MiImpacto, DondeVa, Wrapped: se ve, anima, y Wrapped exporta sin animación.
- [ ] **Step 5:** Commit `feat: Bugui nuevo como el de la campaña, animado`.

### Task 5: Clóset y ropa puesta en todas las pantallas

**Files:**
- Create: `src/screens/recicla/Closet.tsx`
- Modify: `src/screens/recicla/MiImpacto.tsx`, `src/screens/inicio/Inicio.tsx`, `src/screens/recicla/Wrapped.tsx`, `src/screens/recicla/Premios.tsx` (tras canjear accesorio, `recargarPerfil()` y mensaje "Ya se lo puse a Bugui")

**Interfaces:**
- Consumes: `useSesion().perfil.puesto`, `perfil.accesorios`, `recargarPerfil`; `Mascota` (Task 4); la lista de accesorios de premios (`premios_lista` con `tipo='accesorio'`).
- Produces: `<Closet />` (tarjeta en MiImpacto debajo de Bugui).

- [ ] **Step 1: Test que falla** `src/screens/recicla/closet.test.ts` para una función pura exportada desde `Closet.tsx` o `src/logic/mascota.ts`: `alternarPuesto(puesto: string[], a: string): string[]` (pone si no está, quita si está, sin duplicados, orden estable).
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3:** Implementar `alternarPuesto` y `Closet`: Bugui grande con `puesto`; fila de botones por accesorio; los que tiene se ponen/quitan (update `perfiles.puesto` y `recargarPerfil()`; al ponerse, Bugui hace `accion='salta'`); los que no tiene salen con candado y "N puntos" con liga a `/recicla` pestaña Premios. Sin cuenta: `RequiereCuenta` con motivo "vestir a Bugui". Cambiar `accesorios={perfil?.accesorios}` por `accesorios={perfil?.puesto}` en Inicio, MiImpacto y Wrapped.
- [ ] **Step 4:** `npx vitest run`, `npx tsc -b` → PASS.
- [ ] **Step 5:** Commit `feat: clóset de Bugui`.

### Task 6: "Dale de comer a Bugui" en Inicio

**Files:**
- Create: `src/screens/inicio/DaleDeComer.tsx`
- Modify: `src/screens/inicio/Inicio.tsx` (la tarjeta lima de Bugui muestra la barra de hambre y el botón "Darle de comer" que abre el juego), `src/lib/datos.ts` (nada si `recargar` ya existe)

**Interfaces:**
- Consumes: `botesDelJuego`, `residuoAlAzar`, `acierta` (Task 2); `bote` y `Residuo.consejo`; `Mascota` con `accion`; `supabase.rpc('dar_de_comer')`; `useTotales().recargar`; `hambreDesde`, `animoDeHambre` (Task 1); contexto `{ uaem: perfil?.es_uaem ?? false }`.
- Produces: `<DaleDeComer contexto onComio={() => void} />`.

- [ ] **Step 1: Test que falla** `src/screens/inicio/dalecomer.test.ts` sobre una función pura `resultadoJugada(r, elegido, ctx): { acierto: boolean; mensaje: string }` (acierto → "¡Ñam! Va en {bote.nombre}."; error → "Ese no. {r.nombre} va en {bote.nombre}. {r.consejo}").
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3:** Implementar. Flujo: muestra residuo y botes como botones de color (borde negro si el hex es blanco). Acierto → Bugui `accion='come'`; con cuenta llama `dar_de_comer()`: si responde número, muestra "Te quedan N comidas hoy" y `onComio()` (recarga totales, la barra baja a 0); si error 'comió mucho' → "Bugui ya comió mucho hoy, regresa mañana" (Bugui igual come en pantalla); sin cuenta → come en pantalla y "Crea tu cuenta para que Bugui se acuerde". Error → `accion='niega'` y mensaje de la guía. Botón "Otro" saca otro residuo sin repetir. Barra de hambre en la tarjeta: ancho `100 - hambre`%, etiqueta "Llenito / Bien / Con hambre".
- [ ] **Step 4:** `npx vitest run`, `npx tsc -b`, `npm run build` → PASS. Probar en el navegador sin cuenta: 3 jugadas, sin errores en consola.
- [ ] **Step 5:** Commit `feat: dale de comer a Bugui`.

### Task 7: Aplicar en Supabase y publicar

**Files:** ninguno nuevo.

- [ ] **Step 1:** Pegar `supabase/migraciones/2026-12-08-bugui.sql` en el SQL Editor del proyecto `gnmomzgatspwvbfwfqvc` (extensión de Chrome, `monaco...setValue`) y ejecutar.
- [ ] **Step 2:** Verificar con `select column_name from information_schema.columns where table_name='perfiles' and column_name='puesto'` (1 fila), `select count(*) from premios where tipo='accesorio'` (7), `select proname from pg_proc where proname='dar_de_comer'` (1).
- [ ] **Step 3:** `git push`; confirmar que el workflow de Pages termina en verde (`gh run list --limit 1`) y que https://robincontrex.github.io/morelos-circular-app/ carga Inicio con el Bugui nuevo.
