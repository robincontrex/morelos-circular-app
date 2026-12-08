# Bugui animado, con vestuario, que come, y en un widget de Android

Fecha: 2026-12-08 · Estado: aprobado en conversación, falta revisión del documento

## Para qué

La app se ve plana. La campaña (presentación v3, diapositivas 1, 12 y 14) pone a la mascota como vocera: "La mascota habla por la campaña". Queremos que Bugui sea lo más llamativo de la app y que la gente regrese a ella. La UAEM nos dijo que "las vacaciones rompen el hábito"; una mascota que te espera y tiene hambre ataca justo eso. El widget en la pantalla del celular la pone frente a la persona sin abrir la app.

## Metas

1. Bugui se ve igual que el dibujo de la campaña (`resources/campana-morelos-circular/mascota/mascota-feliz.png` en la bóveda): botella verde menta, tapa lima con rayas, bugambilia rosa de 3 pétalos sobre la tapa, ojos negros grandes con brillo, chapitas rosas, boca abierta con lengua, cinturón verde bosque con hoja lima.
2. Bugui está animado dentro de la app: parpadea, flota, la flor se mece, saluda, come (abre y cierra la boca), salta de gusto y se pone triste cuando tiene hambre.
3. Vestuario visible: los 4 accesorios que ya existen (gorrito, lentes, bufanda, capa) se ven puestos, y hay un "clóset" para elegir cuáles trae puestos.
4. Alimentarlo: Bugui tiene hambre que baja con los días. Come cuando la persona hace algo de la campaña.
5. Widget de Android en la pantalla de inicio: Bugui con su ropa y su ánimo, una frase, animado tipo flipbook; al tocarlo abre la app.
6. No cambiar el estilo visual actual (theme.css: fondo #f2f5ee, lima #a8d04a, negro #141414, pasteles menta, lavanda, crema; Poppins; tarjetas redondeadas; barra flotante).

## Fuera de alcance

- Cambiar el diseño del resto de las pantallas.
- Widget para iPhone.
- Notificaciones push.
- Google como forma de entrar (se configura aparte, no es parte de este diseño).

## Lo que no debe pasar (anti-metas)

- Que alimentar a Bugui se vuelva una forma de ganar puntos sin reciclar. Comer **no da puntos**; los puntos siguen saliendo solo de kilos entregados.
- Que el widget exponga datos de la persona: el widget solo sabe cómo está Bugui (etapa, ánimo, ropa). Nada de correo, nombre completo, ubicación ni historial.
- Que la animación haga lenta la app o gaste batería: respetar `prefers-reduced-motion` y pausar cuando la pestaña no se ve.
- Que el widget se quede sin datos y muestre un error feo: si no hay red o no está enlazado, muestra a Bugui normal con "Toca para abrir Morelos Circular".

## Restricciones

- Entrega de la app: 2026-12-09. La parte de adentro de la app (metas 1 a 4) es para esa fecha; el widget (meta 5) va después y no bloquea la entrega.
- La app es PWA (Vite 8, React 19, TypeScript, HashRouter) y la APK sale de PWABuilder como TWA. Un widget necesita código Android nativo, así que la APK con widget se compila en esta compu con el proyecto Android que genera PWABuilder. Hoy no hay Android Studio, SDK ni Java instalados: hay que instalarlos (unos 3 a 4 GB).
- Supabase con RLS: todo lo nuevo en `supabase/schema.sql`, probado en `supabase/prueba-permisos.mjs` (PGlite), y aplicado en el proyecto `gnmomzgatspwvbfwfqvc`.
- Los widgets de Android no corren animación libre. Se anima con un `ViewFlipper` (o `AdapterViewFlipper`) con `autoStart` que pasa cuadros PNG, y Android solo refresca datos del widget cada 30 minutos como mínimo.
- Pruebas: Vitest para la lógica (hoy 46 pasan).

## Enfoques que se consideraron

**Dibujo de Bugui**
- A. Usar los PNG de la campaña tal cual y moverlos con CSS (flotar, rebotar). Rápido, pero no puede parpadear, comer ni ponerse ropa de forma creíble.
- B. Redibujar el SVG por piezas igual al dibujo de la campaña y animar cada pieza. **Elegido**: permite parpadeo, boca, brazos, flor y capas de ropa, y de ese mismo SVG salen los cuadros del widget.
- C. Lottie/Rive. Más bonito, pero requiere herramienta de animación y otra librería; no da tiempo.

**Widget**
- 1. Widget nativo dentro de la APK, enlazado a la cuenta. **Elegido por el usuario.**
- 2. App de widgets de terceros (KWGT) mostrando una imagen de internet. Descartado: cada persona tendría que instalar y configurar otra app.

## Cómo se construye (lo decidido)

### 1. Bugui nuevo (`src/components/Mascota.tsx`)

Se reescribe el SVG para que se parezca al PNG de la campaña, por capas con `id`/`className` para animarlas:
cuerpo, cinturón con hoja, ojos (con párpado para parpadear), boca (abierta, cerrada, triste, masticando), brazos izquierdo y derecho, tapa, flor, chapitas, sombra.

Se mantiene la API actual (`etapa`, `animo`, `pose`, `accesorios`, `tam`, `animar`) para no romper Inicio, MiImpacto, DondeVa, Premios, Wrapped ni Panel. Se agrega:
- `accion?: 'nada' | 'come' | 'salta' | 'saluda'`: dispara una animación de una vez.
- `hambre?: number` (0 a 100), que en 70 o más pone la cara de hambre.

Animaciones con CSS keyframes sobre las capas: flotar (siempre), parpadeo cada 3 a 5 s, flor que se mece, saludo, comer (boca abre y cierra 3 veces, cuerpo se aplasta un poco), salto de gusto, cara triste con hambre. Con `prefers-reduced-motion` solo queda el dibujo quieto.

Etapas de crecimiento (Botellita → Bugambilia en flor, ya existen en `src/logic/mascota.ts`): se conservan y se notan en la flor (sin flor, brote, botón, flor, flor grande con más pétalos).

Ropa como capas encima: gorrito de bugambilia, lentes, bufanda verde, capa (detrás del cuerpo). Llamada de la constructora: agregar 2 o 3 accesorios más en el seed (por ejemplo sombrero de paja, paliacate, mochila).

### 2. Clóset

- Nueva columna `perfiles.puesto text[] not null default '{}'`: qué trae puesto.
- La persona la puede cambiar, pero un trigger en `perfiles` asegura que `puesto` sea subconjunto de `accesorios` (si no, lo recorta). La regla existente que protege `accesorios` se queda igual.
- Pantalla o tarjeta "Clóset de Bugui" (en MiImpacto o en Premios): Bugui grande al centro, abajo los accesorios que tiene como botones para poner o quitar, los que no tiene salen con candado y "X puntos" con liga a Premios.
- Donde hoy se pasa `accesorios={perfil?.accesorios}` a la mascota, se pasa `puesto`.

### 3. Hambre y alimentar

- Hambre de 0 (lleno) a 100 (muy hambriento). Se calcula, no se guarda: sube con las horas desde la última comida. Propuesta: +25 por día; 0 a 39 feliz, 40 a 69 normal, 70 o más con hambre (triste). Función pura en `src/logic/mascota.ts`, probada en Vitest, y la misma regla en SQL para el widget.
- **Qué cuenta como comida**: cualquier actividad que ya alimenta `ultima_actividad` (entregas, reportes, firmas, evidencias) y además una nueva acción "Dale de comer a Bugui".
- **"Dale de comer a Bugui"** (minijuego en Inicio): sale un residuo (de la lista de `GUIAS`), la persona lo arrastra o toca uno de los botes; si acierta, Bugui come con animación y se registra una comida; si falla, Bugui niega con la cabeza y le explica a qué bote va (texto de la guía). Así aprender a separar es lo que lo alimenta, que es el corazón de la campaña.
- Nueva tabla `comidas (id, usuario, creado, motivo)` con RLS: la persona inserta y ve solo las suyas. Límite en servidor: 5 comidas del minijuego por día por persona (función `dar_de_comer()` security definer que cuenta las del día). Comer no da puntos.
- `ultima_actividad` en el RPC de totales incluye `comidas`.
- Sin cuenta: el minijuego funciona igual y Bugui come en pantalla, pero no se guarda y se invita a crear cuenta.

### 4. Widget de Android

**Enlace (una vez)**
- Tabla `widget_enlaces (token uuid primary key default gen_random_uuid(), usuario uuid unique, creado)`. Un token por persona; volver a enlazar lo reemplaza.
- RPC `crear_enlace_widget()` (solo con cuenta) devuelve el token.
- RPC pública `estado_widget(p_token uuid)` security definer: devuelve solo `{ etapa, hambre, puesto }`. Nada más.
- En la app, en Perfil o MiImpacto: botón "Poner a Bugui en mi pantalla". Solo aparece si la app corre dentro de la APK (detectar TWA por `document.referrer` que empieza con `android-app://`). Abre `morelos-circular://widget?t=<token>`; una Activity nativa guarda el token en SharedPreferences, avisa al widget y regresa a la app. Abajo del botón, instrucciones de cómo agregar el widget (mantener presionado en la pantalla de inicio → Widgets → Morelos Circular).

**Widget**
- Proyecto Android que genera PWABuilder, más: `AppWidgetProvider`, layout con `ViewFlipper` de cuadros, capas de ropa encima (ImageViews estáticos), y una frase.
- Cuadros PNG exportados del mismo SVG de Bugui con un script de Node (por ejemplo `resvg-js`) a `android/app/src/main/res/drawable-nodpi/`. Juegos de cuadros por ánimo (feliz, normal, hambre), 3 a 4 cuadros cada uno (parpadeo y brazo), cambio cada 400 a 600 ms. Una capa PNG por accesorio, alineada al cuerpo.
- Datos: `WorkManager` cada 30 minutos llama `estado_widget` con la clave publicable y guarda la respuesta; el widget muestra la última que tenga.
- Frases según ánimo: "¡Estoy lleno! Gracias por separar", "¿Separamos algo hoy?", "Tengo hambre… ¿me das algo de comer?".
- Tocar el widget abre la app en Inicio.
- Sin enlace o sin red: Bugui normal y "Toca para abrir Morelos Circular".

## Decisiones tras la revisión (llamadas mías, el usuario las puede corregir)

- **Hambre reemplaza al ánimo.** `animo` se deriva de `hambre` (0 a 39 feliz, 40 a 69 normal, 70 o más triste) en todas las pantallas y frases. `animoMascota(dias)` se reescribe sobre la nueva función y se actualizan sus pruebas. Una sola regla, no dos estados paralelos.
- **Cada comida deja el hambre en 0.** El hambre sale solo de las horas desde la última comida o actividad (`ultima_actividad`, que ahora incluye `comidas`): +25 por día. El límite de 5 comidas del minijuego al día solo evita abuso. Así la misma fórmula sirve en TypeScript y en SQL.
- **El minijuego usa `RESIDUOS` (`src/logic/clasificar.ts`), no `GUIAS`.** Muestra los botes según el contexto de la persona (UAEM o municipio), igual que "¿Dónde va esto?". Se excluyen los residuos marcados `porConfirmar`. "Especial" sí entra, porque enseñar que las pilas no van a la basura es parte de la campaña.
- **Ropa de quien ya tenía accesorios:** la migración copia `accesorios` a `puesto`, y `canjear()` pone el accesorio nuevo automáticamente. Nadie pierde la ropa que ya traía.
- **Etapa 0 se ve como el dibujo de la campaña**, con su flor de 3 pétalos. Las etapas siguientes agregan: más pétalos, una segunda flor, hojas, y en la última una corona de bugambilias. Crecer suma, nunca quita a la flor.
- **No hay APK publicada todavía.** El widget arranca desde un proyecto nuevo de PWABuilder. El nombre del paquete y la llave de firma se crean una vez y se guardan fuera del repo; la llave no se sube a git. Para la APK la app tiene que estar publicada en internet (GitHub Pages) y servir `/.well-known/assetlinks.json`.
- **Cambios de base de datos:** se agregan a `supabase/schema.sql` (con migración idempotente para el proyecto que ya existe), se prueban en PGlite y se aplican pegándolos en el SQL Editor de Supabase con la extensión de Chrome.

## Lo que queda a criterio de la constructora

- Duraciones exactas de cada animación y número de cuadros del widget.
- Accesorios nuevos (cuáles y su costo en puntos).
- Dónde exactamente vive el clóset (MiImpacto o Premios).
- Diseño visual del minijuego, siempre con el estilo actual.
- Herramienta para exportar cuadros PNG.

## Orden

1. Bugui nuevo animado + vestuario visible + clóset + hambre + minijuego (entrega 2026-12-09).
2. Instalar herramientas Android, compilar la APK con el proyecto de PWABuilder, agregar el widget.
