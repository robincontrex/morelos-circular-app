# Morelos Circular App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A free, installable Spanish PWA (plus Android APK) for the Morelos Circular campaign with the four sections Aprende, Recicla, Participa and Vigila, and a team panel. Downloadable by 2026-12-09.

**Architecture:** Vite + React + TypeScript static PWA, served from GitHub Pages with a HashRouter. Supabase (free tier) provides Postgres with RLS, auth (Google + email OTP), photo storage, and one Edge Function `ia` that holds the Gemini key. Pure logic (classification, geo, points, evidence summary, day counter) lives in `src/logic/` and is unit-tested with Vitest. Screens are thin and checked by hand in the browser preview.

**Tech Stack:** Vite 6, React 19, TypeScript, react-router-dom (HashRouter), vite-plugin-pwa, @supabase/supabase-js, leaflet + react-leaflet (OpenStreetMap tiles), jspdf, html-to-image, html5-qrcode, qrcode.react, Vitest. External free APIs: Nominatim (reverse geocode), Overpass (nearby schools and waterways), Gemini (via the Edge Function).

**Spec:** `docs/superpowers/specs/2026-12-08-morelos-circular-app-design.md`

## Global Constraints

- **Visual direction (spec §7.2), overrides older notes:**
  - frosted-glass UI: cards `background: rgba(20,30,22,.55)` with `backdrop-filter: blur(18px) saturate(140%)`, a 1px border `rgba(255,255,255,.12)` and radius 24–28px;
  - dark forest palette (`#0B140E`, `#13241A`), lime `#C4FF8F` for primary buttons and accents;
  - bottom nav: Inicio, Aprende, Recicla, Participa, Vigila; Perfil sits in the top-right avatar;
  - home `/inicio` is styled like Foku: greeting + date, a mascot card with a speech bubble, two stat chips ("Ánimo", "Kilos este mes"), a lime CTA "¿Dónde va esto?" and "Lo de hoy".
- **Mascot:** an original round guardian (not a copy of the references):
  - big glossy eyes;
  - a translucent PET-bottle body with highlights;
  - the bottle cap as a hat;
  - a bougainvillea `#D61F69` on its head that grows with `etapaMascota`.
  - Built as a layered SVG with gradients. Poses: `saludo`, `megafono`, `feliz`, `triste`.
- **Map:** use `maplibre-gl` with OpenFreeMap tiles (`https://tiles.openfreemap.org/styles/liberty`, free, no key) instead of Leaflet, with pitch 55°, 3D building extrusion and lime markers. Terrain is optional.

- **Cost:** only free tiers, no paid services. SMS login is excluded.
- **Language and layout:** every UI string is in Spanish; mobile-first at a 360–430 px width.
- **Colors and fonts:**
  - colors: background `#0A0A0A`, accent `#C4FF8F`, text `#FFFFFF`, muted `#A3A3A3`, dim `#6B6B6B`, lines `#333333`;
  - font: "Plus Jakarta Sans" from Google Fonts, standing in for Telegraf;
  - logo: `public/logo.png`, copied from the vault `resources/campana-morelos-circular/logo-morelos-circular.png`.
- **Slogan:** "Separa hoy, transforma Morelos".
- **Live camera only** for reports, the evidence log and the stamped receipt: use `getUserMedia`, never a file picker.
- **Signatures:** never store a street or house number. Store the signer's full name, the signature PNG and their distance to the proposal. Coordinates are rounded to 3 decimals.
- **Zone radius:** 500 m.
- **Public view:**
  - the public sees only approved items (`estado <> 'pendiente'`), with no reporter names;
  - the public sees signature counts only;
  - a signer's name appears in the oficio only if they set `mostrar_nombre = true` (default `false`).
- **Gemini key:** only inside the Supabase Edge Function. Never in client code.
- **Unverified institutional data:** shown with the tag "Por confirmar".
- **Interim phone number:** the Cuernavaca phone `777 310 00 00` is tagged "Por confirmar".
- **No anonymous accounts:** an account is required to report, sign, propose or earn points. Browsing Aprende, the map, ¿Quién hace qué? and Vigila needs no account.

## Review Focus

1. **Camera or GPS permission denied** (common in-app and on iOS): show a clear Spanish message with how to enable it. Never show a blank screen. Test: `camara.test.ts` → `pedirCamara` maps `NotAllowedError` to `{ ok:false, motivo:'permiso' }`.
2. **Offline, or the Supabase free project paused:** screens show "Sin conexión, intenta de nuevo" and keep the catalog search working offline. Test: `buscarResiduo` runs without network (pure).
3. **Signer outside the 500 m zone or with no GPS fix:** the signature is refused with a message, not silently saved. Test: `puedeFirmar` returns `{ok:false}` at 501 m and when the location is `null`.
4. **Gemini quota exceeded or unknown object:** fall back to "No lo reconocí, búscalo escribiendo" plus the search box. Test: `clasificarConRespaldo` returns `{fuente:'ninguna'}` when the function throws.
5. **Acuse date unreadable:** require a manual date before starting the counter. The counter never shows negative or NaN days. Test: `diasSinRespuesta` with a future date gives 0, and with an invalid date gives `null`.

---

## File Structure

```
morelos-circular-app/
  index.html, vite.config.ts, package.json, tsconfig.json
  public/ logo.png, icons/ (192, 512), manifest via plugin
  supabase/
    schema.sql            # tables, RLS, views, storage bucket
    functions/ia/index.ts # Gemini proxy: clasificar | leerFecha
  src/
    main.tsx, App.tsx, theme.css
    lib/supabase.ts, lib/auth.tsx, lib/camara.ts, lib/geo-api.ts
    data/ residuos.json, instituciones.json, programas.json,
          guias.json, telefonos.json, insignias.json
    logic/ clasificar.ts, geo.ts, puntos.ts, evidencia.ts,
           peticion.ts, mascota.ts  (+ *.test.ts each)
    components/ Camara.tsx, Mascota.tsx, NavInferior.tsx,
                Firma.tsx, Estado.tsx, PorConfirmar.tsx
    screens/
      aprende/DondeVa.tsx
      recicla/Mapa.tsx, MiImpacto.tsx, Wrapped.tsx, Premios.tsx
      participa/ReporteRapido.tsx, QuienHaceQue.tsx,
                HazQuePase.tsx, Propuesta.tsx, NuevaPropuesta.tsx, Oficio.ts
      vigila/Tablero.tsx
      perfil/Perfil.tsx, Entrar.tsx
      panel/Panel.tsx
  docs/SETUP.md            # Supabase + Gemini + Pages + APK steps
  .github/workflows/pages.yml
```

---

### Task 1: Project skeleton, theme, navigation, PWA, Pages deploy

**Files:**
- Create: the whole skeleton above: `vite.config.ts` (base `'./'`, VitePWA with name "Morelos Circular", short_name "Morelos Circular", theme `#0A0A0A`, display `standalone`), `src/App.tsx` (HashRouter routes `/aprende`, `/recicla`, `/participa`, `/vigila`, `/perfil`, `/panel`; default `/aprende`), `src/components/NavInferior.tsx` (5 tabs: Aprende ♻️, Recicla 🔄, Participa 📣, Vigila 👁, Perfil), `src/theme.css`, `.github/workflows/pages.yml`, `.gitignore`.
- Test: `src/logic/sanity.test.ts`.

**Interfaces:**
- Produces: `<NavInferior/>`, route paths above, CSS variables `--bg --acento --texto --suave --tenue --linea`.

- [ ] **Step 1:** `git init` in `C:\Users\issac\Documents\morelos-circular-app`, then `npm create vite@latest . -- --template react-ts` and install the stack deps.
- [ ] **Step 2:** Write `sanity.test.ts`: `expect(1+1).toBe(2)`. Run `npx vitest run`. Expected: PASS.
- [ ] **Step 3:** Implement the theme, nav, routes with placeholder screens, the PWA config and icons generated from the logo.
- [ ] **Step 4:** Run `npm run build`. Expected: `dist/` contains `manifest.webmanifest` and `sw.js`.
- [ ] **Step 5:** Commit: `feat: esqueleto PWA con navegación y tema`.

### Task 2: Waste catalog and classification logic

**Files:**
- Create: `src/data/residuos.json` (at least 80 everyday items, each with `nombre`, `sinonimos[]`, `categoria`, `consejo`, `destino`), `src/logic/clasificar.ts`.
- Test: `src/logic/clasificar.test.ts`.

**Interfaces:**
- Produces:
  - `type Categoria = 'organico'|'papel'|'valorizable'|'pet'|'no_valorizable'|'especial'` (especial covers batteries, electronics, tires and medicines, which go to collection drives);
  - `type Contexto = { uaem: boolean }`;
  - `buscarResiduo(texto: string): Residuo[]`, accent- and case-insensitive, matching name or synonyms, ranked;
  - `bote(cat: Categoria, ctx: Contexto): { color: string; nombre: string; hex: string }`;
  - `clasificarConRespaldo(foto: Blob, ctx, llamarIA: (b:Blob)=>Promise<{objeto:string;categoria:Categoria}>): Promise<{fuente:'catalogo'|'ia'|'ninguna'; residuo?: Residuo; categoria?: Categoria}>`.
- **UAEM bins** (spec §6.1):
  - organico → verde `#2E9E44`;
  - papel → amarillo `#F2C200`;
  - valorizable → blanco `#FFFFFF`;
  - pet → azul `#1E6FD9`;
  - no_valorizable → gris `#8A8A8A`.
- **General bins (non-UAEM):** organico → "Orgánico"; papel, valorizable and pet → "Reciclable"; no_valorizable → "Sanitario / no reciclable". All three are tagged "Por confirmar con el municipio".
- **Especial**, in both contexts: "Acopio especial (no va al bote)".

- [ ] **Step 1:** Write the failing tests:
  - `buscarResiduo('Botella de agua')[0].categoria === 'pet'`;
  - `buscarResiduo('cascara de platano')[0].categoria === 'organico'`, with no accent;
  - `bote('pet',{uaem:true}).color === 'azul'`;
  - `bote('pet',{uaem:false}).nombre === 'Reciclable'`;
  - `clasificarConRespaldo` returns `{fuente:'ninguna'}` when `llamarIA` rejects.
- [ ] **Step 2:** Run `npx vitest run src/logic/clasificar.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement the catalog and functions. The catalog is checked first by the AI's `objeto` text: if the AI returns an object found in the catalog, use the catalog's category.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: catálogo de residuos y clasificación con código UAEM`.

### Task 3: Geo logic and free geo APIs

**Files:**
- Create: `src/logic/geo.ts`, `src/lib/geo-api.ts`, `src/data/telefonos.json`.
- Test: `src/logic/geo.test.ts`.

**Interfaces:**
- Produces:
  - `distanciaM(a:{lat,lng}, b:{lat,lng}): number` (haversine);
  - `puedeFirmar(yo:{lat,lng}|null, propuesta:{lat,lng}, radio=500): {ok:boolean; distancia?:number; motivo?:'sin_ubicacion'|'fuera_de_zona'}`;
  - `redondear(c:{lat,lng}): {lat,lng}` (3 decimals);
  - `enCampusUAEM(c): boolean` (within 800 m of Chamilpa campus `18.9810,-99.2370`);
  - `telefonoMunicipio(nombre:string): {municipio, telefono, porConfirmar:boolean} | null`;
  - in `geo-api.ts`: `municipioYColonia(c): Promise<{municipio:string; colonia:string}>` (Nominatim reverse, `zoom=16`, Spanish), and `lugaresCercanos(c, radio=150): Promise<{tipo:'escuela'|'kinder'|'barranca'|'rio'; nombre:string; distancia:number}[]>` (Overpass: `amenity=school|kindergarten`, `waterway`, `natural=valley`).
- **`telefonos.json`:** Cuernavaca `777 310 00 00`, with `porConfirmar: true`. Add Jiutepec, Temixco, Emiliano Zapata and Cuautla with `telefono: null`, which shows "Aún no tenemos el número".

- [ ] **Step 1:** Write the failing tests:
  - `puedeFirmar` gives ok at 499 m;
  - `{ok:false, motivo:'fuera_de_zona'}` at 501 m;
  - `motivo:'sin_ubicacion'` for `null`;
  - `redondear({lat:18.92345,lng:-99.23456})` gives `{lat:18.923,lng:-99.235}`;
  - `telefonoMunicipio('Cuernavaca').porConfirmar === true`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement. The API calls time out after 8 s and return an empty or `null` result, never an exception.
- [ ] **Step 4:** Run them. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: lógica de distancia, zona y teléfonos por municipio`.

### Task 4: Supabase schema, auth, camera helper and setup guide

**Files:**
- Create: `supabase/schema.sql`, `supabase/functions/ia/index.ts`, `src/lib/supabase.ts`, `src/lib/auth.tsx`, `src/lib/camara.ts`, `src/components/Camara.tsx`, `src/screens/perfil/Entrar.tsx`, `src/screens/perfil/Perfil.tsx`, `docs/SETUP.md`, `.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- Test: `src/lib/camara.test.ts`.

**Interfaces:**
- **Tables** (all `id uuid pk default gen_random_uuid()`, `creado timestamptz default now()`):
  - `perfiles(id = auth.uid pk, nombre, es_uaem bool, rol text default 'usuario' check in ('usuario','equipo','institucion'), accesorios text[])`;
  - `puntos_acopio(nombre, lat, lng, recibe text[], horario, tipo 'fijo'|'evento'|'tienda', fecha_inicio, fecha_fin, programa, por_confirmar bool)`;
  - `entregas(usuario uuid, punto uuid, kilos numeric, categoria, registrado_por uuid)`;
  - `reportes(usuario, foto_path, tipo_residuo, lat, lng, municipio, colonia, cercanos jsonb, sin_camion bool, estado 'pendiente'|'publicado'|'atendido'|'rechazado', respuesta text)`;
  - `propuestas(autor, titulo, descripcion, categoria, lat, lng, municipio, colonia, foto_path, estado 'pendiente'|'abierta'|'entregada'|'aprobada'|'rechazada', autoridad, fecha_entrega date, acuse_path, respuesta text, contacto text)`;
  - `bitacora(propuesta uuid, usuario, foto_path, lat, lng)`;
  - `firmas(propuesta, usuario, nombre_completo, firma_path, distancia_m int, mostrar_nombre bool default false, unique(propuesta, usuario))`;
  - `jornadas(propuesta uuid null, titulo, fecha timestamptz, lugar, lat, lng)`;
  - `asistentes(jornada, usuario, unique)`;
  - `dias_recoleccion(municipio, colonia, dias int[])`, where 0 means Sunday;
  - `premios(titulo, descripcion, costo_puntos int, tipo 'accesorio'|'codigo'|'constancia'|'rifa', codigo text, vigente bool)`;
  - `canjes(usuario, premio)`.
- **RLS:**
  - public `select` on approved rows only;
  - the owner can `insert` their own rows;
  - `rol in ('equipo','institucion')` can `update` the `estado` and `respuesta` of reportes and propuestas;
  - only `equipo` inserts `entregas` and edits `puntos_acopio` and `premios`;
  - `firmas` are readable only by `equipo`, the propuesta's `autor` (for the oficio) and the signer;
  - the public sees counts through the view `conteo_firmas(propuesta, total)`.
- **Views:** `conteo_firmas`, `tablero(municipio, kilos, reportes, atendidos, propuestas_abiertas, max_dias_sin_respuesta)`, `mis_totales(usuario, kilos, entregas, ultima)`.
- **Storage:** bucket `fotos` (public read, authenticated write, max 3 MB, JPEG only).
- **Trigger:** `perfiles.es_uaem` is true when the auth email ends with `@uaem.edu.mx` or `@uaem.mx`. This is the UAEM link: signing in with the institutional email.
- **Edge Function `ia`:**
  - takes POST `{accion:'clasificar'|'leerFecha', imagen_base64}`;
  - calls Gemini `gemini-2.5-flash` with the key from `Deno.env.get('GEMINI_API_KEY')`;
  - `clasificar` returns `{objeto, categoria}`, constrained to the `Categoria` list;
  - `leerFecha` returns `{fecha: 'YYYY-MM-DD'|null}`;
  - allows CORS for the Pages origin.
- **Client:**
  - `auth.tsx` exports `useSesion(): {usuario, perfil, cargando}`, `entrarConGoogle()`, `pedirCodigo(email)`, `verificarCodigo(email, codigo)` and `salir()`;
  - `camara.ts` exports `pedirCamara(): Promise<{ok:true; stream:MediaStream}|{ok:false; motivo:'permiso'|'sin_camara'|'otro'}>` and `capturar(video:HTMLVideoElement, maxLado=1280): Promise<Blob>` (JPEG, quality 0.8);
  - `<Camara onFoto={(b:Blob)=>void}/>` shows the live view and a shutter button only, with no file input.
- **`SETUP.md`:** numbered, plain-Spanish steps for the user:
  1. create a free Supabase project;
  2. paste `schema.sql` into the SQL editor and run it;
  3. enable Google and Email providers;
  4. create the Edge Function `ia` in the dashboard editor and paste its code;
  5. create a Gemini key in Google AI Studio and add it as the secret `GEMINI_API_KEY`;
  6. copy the URL and anon key into the GitHub repo secrets;
  7. make your own profile `rol='equipo'` with an SQL one-liner.

- [ ] **Step 1:** Write the failing tests: `pedirCamara`, with a mocked `getUserMedia` rejecting `NotAllowedError`, returns `motivo:'permiso'`, and rejecting `NotFoundError` returns `'sin_camara'`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement everything above. In `Entrar.tsx`, the email-code flow comes first, with the Google button below it.
- [ ] **Step 4:** Run the tests. Expected: PASS. Run `npm run build`. Expected: success.
- [ ] **Step 5:** Commit: `feat: base de datos, cuentas, cámara en vivo y guía de configuración`.

### Task 5: Aprende — ¿Dónde va esto? and the mascot

**Files:**
- Create: `src/screens/aprende/DondeVa.tsx`, `src/components/Mascota.tsx`, `src/logic/mascota.ts`.
- Test: `src/logic/mascota.test.ts`.

**Interfaces:**
- Consumes: `buscarResiduo`, `bote`, `clasificarConRespaldo` (Task 2); `<Camara/>` and `enCampusUAEM` (Tasks 3 and 4); `useSesion`.
- Produces:
  - `etapaMascota(kilosTotales:number): 0|1|2|3|4`, where the thresholds `[0, 1, 5, 15, 40]` kg mean botella, botella con brote, maceta, bugambilia con botón, bugambilia en flor;
  - `animoMascota(diasSinActividad:number): 'feliz'|'normal'|'triste'`, with the cutoffs ≤3 and ≤10;
  - `<Mascota etapa animo accesorios/>`, an inline SVG: a clear plastic-bottle body with a label as clothing and the cap as a hat. Stages 2–4 grow a magenta bougainvillea `#D61F69`. This is a placeholder until the team's drawing arrives.
- **Screen:**
  - search box on top;
  - "Tomar foto" opens `<Camara/>`;
  - the result card shows a big bin color circle, the bin name, the item, the consejo and "¿A dónde va después?" (`destino`);
  - the UAEM context is set from `perfil.es_uaem` or `enCampusUAEM(gps)`;
  - the mascot shows a tip line.

- [ ] **Step 1:** Write the failing tests: `etapaMascota(0)===0`, `etapaMascota(5)===2`, `etapaMascota(40)===4`, `animoMascota(11)==='triste'`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement the logic, the SVG and the screen.
- [ ] **Step 4:** Run the tests. Expected: PASS. In the browser preview, search "vaso de unicel" and get a result card.
- [ ] **Step 5:** Commit: `feat: ¿Dónde va esto? con foto, búsqueda y mascota`.

### Task 6: Recicla — map, points, impact, badges, rewards, Wrapped

**Files:**
- Create: `src/screens/recicla/Mapa.tsx`, `MiImpacto.tsx`, `Wrapped.tsx`, `Premios.tsx`, `src/logic/puntos.ts`, `src/data/insignias.json`, `src/data/programas.json`.
- Test: `src/logic/puntos.test.ts`.

**Interfaces:**
- Produces:
  - `PUNTOS_POR_KG = 10`;
  - `puntosDe(entregas:{kilos:number}[], canjes:{costo:number}[]): number` (earned minus spent, never below 0);
  - `insigniasDe(kilos:number, reportes:number, firmas:number): Insignia[]`. `insignias.json` contains:
    - "Separador novato" (1 kg);
    - "Héroe del PET" (10 kg);
    - "Guardián de la barranca" (3 reportes publicados);
    - "Vecino activo" (1 firma);
    - "Transformador" (40 kg);
  - `equivalencias(kilos): {botellas:number; diasPromedio:number}`, where botellas = kilos / 0.025 rounded, and diasPromedio = kilos / 1.1 with one decimal (PED average 1.1 kg per person per day, tagged "Por confirmar");
  - `programas.json` holds the SDS programs Trueque Verde, Llantatón, Ponte Pilas and Parques Raíces, plus the UAEM's Promotores Ambientales (constancia ~20 h), talleres and recorridos. Each has `institucion`, `descripcion`, `como_participar`, `por_confirmar`.
- **Screens:**
  - **Map:** Leaflet centered on Cuernavaca `18.9242,-99.2216`, zoom 13. Points come from `puntos_acopio`, with event points shown only between their dates. The popup shows what it accepts, the schedule and a "Por confirmar" badge.
  - **MiImpacto:**
    - kilos, points, equivalences, badges and the mascot;
    - a **QR of the user id** (`qrcode.react`) that staff scan at a collection point to register a drop-off.
  - **Wrapped:** a 1080×1920 card built with `html-to-image`, holding the logo, kilos, botellas, mascot and slogan. Share it with `navigator.share({files})`, falling back to a download.
  - **Premios:** lists vigente premios. Redeeming inserts into `canjes` only if `puntosDe ≥ costo`. A `codigo` premio reveals its code after redemption.

- [ ] **Step 1:** Write the failing tests:
  - `puntosDe([{kilos:2}],[{costo:5}])===15`;
  - `puntosDe([],[{costo:5}])===0`;
  - `insigniasDe(10,0,0)` includes "Héroe del PET";
  - `equivalencias(1)` gives `{botellas:40, diasPromedio:0.9}`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement the logic and the 4 screens. The Recicla tab has sub-tabs Mapa, Mi impacto and Premios.
- [ ] **Step 4:** Run the tests. Expected: PASS. In the preview, the map renders with a seeded point.
- [ ] **Step 5:** Commit: `feat: Recicla con mapa, puntos, insignias, premios y resumen compartible`.

### Task 7: Participa — Reporte rápido and ¿Quién hace qué?

**Files:**
- Create: `src/screens/participa/ReporteRapido.tsx`, `QuienHaceQue.tsx`, `src/data/instituciones.json`, `src/components/PorConfirmar.tsx`.

**Interfaces:**
- Consumes: `<Camara/>`, `municipioYColonia`, `lugaresCercanos`, `telefonoMunicipio`, `redondear`, and the `ia` function (`clasificar` maps to the residue type).
- `hoyNoPasaCamion(dias:int[]|null, hoy:Date): boolean|null` lives in `src/logic/geo.ts`. It returns `null` when the days are unknown.
- **Flow:** photo → AI type → GPS, municipio, colonia and nearby places → "Hoy no pasa el camión" when known, plus a link "¿Sabes qué días pasa? Regístralo" that upserts `dias_recoleccion` → "Le toca a: Ayuntamiento de {municipio}" with `<a href="tel:...">Llamar</a>` and a short script to read aloud → "Guardar reporte" (status `pendiente`, waiting for moderation). Rows 1–5 of spec §6.5.
- **`instituciones.json`:** SDS, PROPAEM, Ayuntamiento de Cuernavaca (Servicios Públicos, Fiscalía Ambiental municipal), CONAGUA, the UAEM's Coordinación de Desarrollo Sustentable and PROGAU, and the ayudantías municipales. Each has `que_hace`, `cuando_acudir`, `contacto`, `fuente`, `por_confirmar`. ¿Quién hace qué? also lists `programas.json`.

- [ ] **Step 1:** Add tests to `geo.test.ts` for `hoyNoPasaCamion([2,4], tuesday) === false`, `([2,4], monday) === true` and `(null, any) === null`. Run them. Expected: FAIL.
- [ ] **Step 2:** Implement and run. Expected: PASS.
- [ ] **Step 3:** Build both screens. In the preview, open ¿Quién hace qué? and check that the "Por confirmar" badges render.
- [ ] **Step 4:** Commit: `feat: reporte rápido con IA y GPS, y ¿Quién hace qué?`.

### Task 8: Participa — Haz que pase (proposals, evidence, signatures, oficio, counter, jornadas)

**Files:**
- Create: `src/screens/participa/HazQuePase.tsx` (list), `NuevaPropuesta.tsx`, `Propuesta.tsx` (detail), `Oficio.ts`, `src/components/Firma.tsx`, `src/logic/evidencia.ts`, `src/logic/peticion.ts`, `src/data/guias.json`.
- Test: `src/logic/evidencia.test.ts`, `src/logic/peticion.test.ts`.

**Interfaces:**
- Produces:
  - `resumenEvidencia(registros:{creado:string}[], cercanos:{tipo,distancia}[]): string`. Example: "18 registros en 6 semanas, sobre todo martes y jueves, a 80 m de un kínder". Weekdays are listed when ≥60% of records fall on them, at most 2 days. The nearest school or kínder is included if ≤150 m.
  - `diasSinRespuesta(fechaEntrega:string, hoy:Date): number|null`. It returns 0 for a future date and `null` for an invalid one.
  - `siguientePaso(dias:number): 'esperar'|'recordatorio'|'escalar'`, with the cutoffs <10, <30, ≥30.
  - `guiaPara(categoria): Guia`. `guias.json` covers the categories `acopio`, `tiradero`, `barranca`, `contenedor`, `limpieza`, `otro`. Each guide has `autoridad`, `oficina`, `que_llevar[]`, `que_pedir`, `sugerir_ayudante:true`, `por_confirmar`. The `barranca` guide mentions Ayuntamiento, PROPAEM and CONAGUA. The `limpieza` guide mentions adopción de espacios públicos.
  - `generarOficio(p:Propuesta, firmas:{nombre:string|null, firma_png:string|null}[], total:number, resumen:string, opciones:{reservaIdentidad:boolean; contacto:string; nombreEntrega:string}): Blob` (jsPDF, letter size).
- **Oficio content:**
  - place and date, addressed to `guia.autoridad`;
  - subject = the title;
  - body: the request, the evidence summary, "Esta solicitud cuenta con el respaldo de {total} vecinos verificados de la zona", and a citation of art. 8 constitucional;
  - if `reservaIdentidad`, the paragraph asking to keep the petitioner's identity confidential (LGEEPA art. 190);
  - the contact line;
  - an annex with only the signers who set `mostrar_nombre`.
- **Detail screen:**
  - photo and status;
  - the evidence summary and "Agregar evidencia" (`<Camara/>` → `bitacora` row);
  - the signature count and "Firmar". Signing requires an account and runs `puedeFirmar`. `<Firma/>` is a canvas finger pad that exports a PNG, plus a full-name field and a checkbox "Mostrar mi nombre en el oficio" (unchecked);
  - the guide card;
  - for the author: "Generar oficio" → PDF download, then "Ya lo entregué" → `<Camara/>` photo of the acuse → the `ia` `leerFecha` action pre-fills the date, which stays editable and is required;
  - the public counter "{n} días sin respuesta" and the `siguientePaso` advice;
  - the response box once answered;
  - jornadas with a "Voy" toggle.
- New proposals have status `pendiente` and show "En revisión por el equipo".

- [ ] **Step 1:** Write the failing tests:
  - `resumenEvidencia` with 6 records, all on Tuesdays and Thursdays over 3 weeks, plus a kínder at 80 m, contains "martes y jueves" and "80 m de un kínder";
  - `diasSinRespuesta('2026-11-23', new Date('2026-12-08'))===15`;
  - future → 0, `'xx'` → `null`;
  - `siguientePaso(15)==='recordatorio'`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement the logic, then `Oficio.ts`. Add a test that `generarOficio` returns a Blob of type `application/pdf` whose text, extracted from `doc.output()`, contains "vecinos verificados" and no street numbers.
- [ ] **Step 4:** Implement the screens. Run the tests. Expected: PASS. Build. Expected: success.
- [ ] **Step 5:** Commit: `feat: Haz que pase con evidencia, firmas protegidas, oficio y contador`.

### Task 9: Vigila — public dashboard and zone log

**Files:**
- Create: `src/screens/vigila/Tablero.tsx`.

**Interfaces:**
- Consumes: the views `tablero` and `conteo_firmas`, plus the published `reportes` and `propuestas`.
- **Screen:**
  - totals cards (kilos, reportes, atendidos, solicitudes abiertas);
  - a per-municipio table;
  - a list "Solicitudes esperando respuesta", sorted by days without an answer (longest first);
  - a small map of published reports, with no names shown.

- [ ] **Step 1:** Build the screen. In the preview, with seed data, totals render and the sort order is the longest wait first.
- [ ] **Step 2:** Commit: `feat: tablero público de resultados`.

### Task 10: Team panel (moderation, drop-offs, answers, content)

**Files:**
- Create: `src/screens/panel/Panel.tsx`.

**Interfaces:**
- Visible only when `perfil.rol in ('equipo','institucion')`. Tabs:
  - **Moderar:** pending reportes and propuestas with Approve / Reject, plus a reminder "Rechaza fotos con caras o placas";
  - **Registrar entrega:** scan the user's QR with `html5-qrcode`, choose the punto, enter kilos and categoría, and insert `entregas`;
  - **Responder:** set the estado and respuesta of reportes and propuestas;
  - **Contenido** (equipo only): CRUD for `puntos_acopio`, `premios` and `jornadas`.

- [ ] **Step 1:** Build the panel. In the preview with an `equipo` profile, approving a pending proposal makes it appear in the public list.
- [ ] **Step 2:** Commit: `feat: panel del equipo`.

### Task 11: Seed data, deploy, APK

**Files:**
- Create: `supabase/seed.sql`, holding sample puntos (Reciclatón Parque Chapultepec as a past event, UAEM Unidad Universitaria de Acopio de Residuos at Chamilpa, and others marked `por_confirmar`) and premios (mascot accessories: gorro, lentes, bufanda). The seed contains no fake reports, signatures or drop-offs.
- Modify: `docs/SETUP.md` (seed step, the APK section).

- [ ] **Step 1:** Run `npx vitest run`. Expected: all PASS. Run `npm run build`. Expected: success.
- [ ] **Step 2:**
  - create the GitHub repo `morelos-circular-app` (public, needed for free Pages) with `gh repo create`, after the user confirms;
  - push and enable Pages through Actions;
  - expected: the site is live at `https://robincontrex.github.io/morelos-circular-app/`.
- [ ] **Step 3:** Once the user has finished SETUP steps 1–7, the build reads the secrets. Smoke test on the live URL: sign in, search, photo classify, report, propose, sign, panel approve, dashboard.
- [ ] **Step 4:** APK: on pwabuilder.com, enter the live URL → Android → package id `mx.morelos.circular`, app name "Morelos Circular" → generate. The user approves the download. Put the APK in `Documents\morelos-circular-app\apk\` and send it to the user.
- [ ] **Step 5:** Commit: `chore: datos iniciales, despliegue y APK`.
