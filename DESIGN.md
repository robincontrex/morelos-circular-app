---
name: Morelos Circular
description: App de reciclaje y participación ciudadana de Cuernavaca, con Bugui, en un estilo suave y amigable con los colores de la campaña.
colors:
  bugambilia: "#d61f69"
  lima: "#a8d04a"
  lima-suave: "#e7f3cb"
  lima-tinta: "#3f5a10"
  rosa: "#fde4ee"
  rosa-tinta: "#8f1446"
  menta: "#e2f1e4"
  menta-tinta: "#1f4a2a"
  lavanda: "#ece6f8"
  lavanda-tinta: "#4d3f6e"
  crema: "#fdecd9"
  crema-tinta: "#6e4310"
  fondo: "#f6f6f1"
  superficie: "#ffffff"
  texto: "#1f1a1d"
  suave: "#6d6670"
  tenue: "#756e78"
  linea: "rgba(31, 26, 29, 0.07)"
typography:
  display:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    letterSpacing: "-0.01em"
  number:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
  label:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
rounded:
  fila: "16px"
  campo: "18px"
  aviso: "20px"
  foto: "22px"
  tarjeta: "26px"
  hero: "30px"
  pill: "999px"
  circulo: "50%"
spacing:
  xs: "8px"
  sm: "12px"
  md: "14px"
  lg: "18px"
  tarjeta: "20px"
  seccion: "26px"
components:
  button-primary:
    backgroundColor: "{colors.bugambilia}"
    textColor: "{colors.superficie}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "15px 22px"
  button-secondary:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.pill}"
    padding: "15px 22px"
  button-small:
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  chip:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  chip-active:
    backgroundColor: "{colors.bugambilia}"
    textColor: "{colors.superficie}"
  input:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto}"
    rounded: "{rounded.campo}"
    padding: "14px 18px"
  card:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.tarjeta}"
    padding: "20px"
  tabs:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.pill}"
    padding: "5px"
  tab-active:
    backgroundColor: "{colors.rosa}"
    textColor: "{colors.rosa-tinta}"
    rounded: "{rounded.pill}"
  nav-bottom:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.pill}"
    padding: "8px 6px"
  nav-item-active:
    backgroundColor: "{colors.bugambilia}"
    textColor: "{colors.superficie}"
    rounded: "{rounded.circulo}"
    size: "44px"
  quick-action:
    rounded: "{rounded.circulo}"
    size: "64px"
  row-now:
    rounded: "{rounded.foto}"
    padding: "13px 14px"
---

# Design System: Morelos Circular

## Overview

**Creative North Star: "La compañera de colonia"**

Morelos Circular es una compañera diaria, suave y amable: te saluda por tu nombre junto a Bugui, te enseña de un vistazo cómo vas hoy y deja las cuatro acciones de todos los días a un toque. Los colores de la campaña (verde lima y bugambilia) se usan en versión pastel para casi todo y en versión plena solo para lo que se toca o lo que importa. El suelo es un blanco apenas entibiado; encima flotan tarjetas blancas muy redondas con sombra difusa, filas teñidas en pastel y botones en forma de píldora o círculo.

La densidad es de app de bolsillo: una sola columna de 480px como máximo, márgenes de 18px, bloques separados por 14 a 18px y números grandes en Poppins Bold para que el avance se lea en dos segundos, de pie y con prisa. Bugui es parte del sistema visual, no un adorno: aparece en el saludo, en su tarjeta de pancita y en el clóset, y es lo único que se mueve por sí solo.

Este mundo reemplaza al anterior, plano en lima y negro con tarjetas iguales. Ese tablero de tarjetas idénticas y planas es el anti-referente confirmado.

**Key Characteristics:**
- Colores de campaña en pastel; bugambilia plena solo para acción, selección y la palabra clave del título.
- Tarjetas blancas de esquinas muy redondas (26px) con sombra suave cálida; las tarjetas teñidas no llevan sombra.
- Todo lo tocable es píldora (999px) o círculo.
- Poppins local (400 a 700) en toda la app; números en 700 con tracking negativo.
- Iconos de línea dibujados (trazo 1.8, puntas redondas) dentro de círculos pastel.
- Barra de navegación flotante en píldora blanca; la sección activa es un círculo bugambilia relleno.

## Colors

Paleta de campaña en pastel: cada tono suave tiene su "tinta" oscura del mismo matiz para texto e iconos encima, y la bugambilia plena queda reservada.

### Primary
- **Bugambilia** (`bugambilia`): el color de la acción. Botón principal, chip activo, círculo de la sección activa en la barra, interruptores encendidos, anillo de foco, cursor de texto, la palabra clave del título (`<b>` dentro del título) y el arco exterior del anillo "Hoy". En el código también existe como `--acento` con el mismo valor.

### Secondary
- **Lima de campaña** (`lima`): el color del logro. Días activos en la semana, arco interior del anillo, relleno de barras de progreso, marcadores de acopio en el mapa. Siempre con texto `texto` encima, nunca blanco.
- **Lima suave** (`lima-suave`) con **Tinta lima** (`lima-tinta`): tarjeta de Bugui, aviso de éxito, icono "¿Dónde va?", punto de icono por defecto.

### Tertiary
Familia pastel de apoyo, siempre en pareja fondo + tinta:
- **Rosa bugambilia** (`rosa` / `rosa-tinta`): pestaña activa, filas de propuestas en espera, selección de texto, pista del anillo exterior, acción "Reportar".
- **Menta** (`menta` / `menta-tinta`): filas de jornadas, primer dato de cada rejilla, pista de barras.
- **Lavanda** (`lavanda` / `lavanda-tinta`): consejo del día, avatar, acción "Mi QR".
- **Crema** (`crema` / `crema-tinta`): avisos, etiqueta "por confirmar", fila del tablero público, acción "Llevar".

### Neutral
- **Blanco entibiado** (`fondo`): suelo de todas las pantallas y fondo de campos, chips y botones secundarios dentro de tarjetas.
- **Superficie blanca** (`superficie`): tarjetas, barra de navegación, pestañas, globos de Bugui.
- **Tinta ciruela** (`texto`): texto principal; un casi-negro con un toque de vino, nunca negro puro.
- **Gris ciruela** (`suave`): subtítulos, claves de datos, etiquetas.
- **Gris tenue** (`tenue`): placeholders, etiquetas inactivas de la barra, días sin actividad.
- **Línea** (`linea`): separadores y bordes de listas, al 7%.

### Named Rules
**The Pareja Rule.** Un fondo pastel siempre lleva su tinta del mismo matiz para texto e iconos (`rosa` con `rosa-tinta`, `crema` con `crema-tinta`). Nunca texto gris ni negro sobre pastel teñido salvo en los datos de rejilla, que usan `texto`.

**The Bugambilia Reservada Rule.** La bugambilia plena marca solo lo accionable o lo seleccionado, más una palabra clave por título. Si aparece en un fondo decorativo, sobra.

## Typography

**Display Font:** Poppins (con system-ui, sans-serif), servida localmente en woff2 (400, 500, 600, 700, latin y latin-ext) para funcionar sin internet.
**Body Font:** Poppins.

**Character:** Una sola familia geométrica y redonda, amable y muy legible en celular. La jerarquía sale del peso y el tamaño, no de mezclar familias.

### Hierarchy
- **Display** (700, 32px, 1.05, -0.03em): solo el "¡Hola, Nombre!" del saludo en Inicio.
- **Headline** (700, 30px, 1.12, -0.025em, `text-wrap: balance`): título de cada pantalla; su palabra clave va en bugambilia.
- **Title** (700, 19px, -0.01em): encabezados de sección y de tarjeta ("Hoy", "Ahora", "La pancita de Bugui").
- **Number** (700, 22px en "Hoy" y 30px en datos de rejilla, tracking -0.02em): cifras de avance; la unidad va al lado en 12px/500 color `suave`.
- **Body** (400, 15px en botones; 14px subtítulos y avisos; 16px en campos para evitar el zoom de iOS).
- **Label** (600, 13px; 12 a 12.5px en chips del saludo y acciones; 10px en la barra): chips, pestañas, etiquetas de acción. Sin mayúsculas forzadas.

### Named Rules
**The Cifra Grande Rule.** El dato que importa se escribe grande y en 700; su contexto va pequeño, en 500 y en `suave`, en la misma línea o justo debajo.

## Layout

Una columna centrada de 480px máximo (`.pantalla`), con 18px a los lados, respetando `safe-area-inset` arriba y reservando abajo la altura de la barra (80px) más 30px. Ritmo vertical: 14px entre tarjetas, 18px tras el saludo y las acciones, 26px antes de cada encabezado de sección. Dentro de las tarjetas, 20px de relleno.

Patrones de rejilla reales: acciones rápidas en 4 columnas iguales (gap 8px), datos en 2 columnas (gap 12px), barra de navegación en 5 columnas. Las filas usan `gap` de 10 a 12px. No hay breakpoints: el diseño es de teléfono y en pantallas grandes la columna simplemente se centra. La opción "letra grande" escala la pantalla y la barra con `zoom: 1.2`.

## Elevation & Depth

Sistema híbrido: las superficies blancas se elevan con una sombra difusa de dos capas en tono ciruela cálido; las superficies teñidas en pastel son planas y se separan por color. La sombra nunca es dura ni desplazada en bloque.

### Shadow Vocabulary
- **Sombra suave** (`--sombra`: `0 1px 2px rgba(60,30,45,.04), 0 8px 24px rgba(60,30,45,.06)`): tarjetas blancas, chips sobre el fondo, avatar, botones secundarios, círculos de acción, globos.
- **Sombra alta** (`--sombra-alta`: `0 2px 4px rgba(60,30,45,.05), 0 14px 34px rgba(60,30,45,.10)`): solo la barra de navegación flotante.
- **Resplandor bugambilia** (`0 2px 4px rgba(214,31,105,.18), 0 10px 22px rgba(214,31,105,.22)`): botón principal; en el círculo activo de la barra, `0 8px 18px rgba(214,31,105,.32)`.
- **Halo del saludo** (`0 10px 30px rgba(214,31,105,.10)`): la tarjeta de saludo con degradado.

### Named Rules
**The Blanco Flota, Pastel Descansa Rule.** Una tarjeta blanca lleva `--sombra`; la misma tarjeta teñida (menta, lima, lavanda, crema, rosa) pierde la sombra. Nunca sombra sobre pastel.

## Shapes

Todo es redondo. Tarjetas a 26px, el saludo a 30px, filas "Ahora" y fotos a 22px, avisos a 20px, campos y prendas a 18px, botones de juego a 16px. Lo tocable es píldora (999px) o círculo perfecto: botones, chips, pestañas, la barra, los círculos de acción (64px), los de la barra (44px), avatar (46px), días de la semana (36px). El globo de Bugui es la única forma asimétrica: 18px con la esquina inferior izquierda a 6px, como cola de diálogo. No hay bordes de contorno; la separación es por color, sombra o una línea al 7%.

## Components

### Buttons
Redondos, generosos y con presencia, pero nunca duros.
- **Shape:** píldora completa (999px), ancho completo por defecto, alto mínimo 40px.
- **Primary:** fondo bugambilia, texto blanco 600 15px, relleno 15px 22px, resplandor bugambilia.
- **Pressed:** `scale(.98)` en 150ms con `cubic-bezier(.2,.8,.2,1)`.
- **Disabled:** opacidad 0.4, sin sombra.
- **Secondary:** superficie blanca con sombra suave y texto `texto`; dentro de una tarjeta pasa a fondo `fondo` sin sombra.
- **Small:** ancho automático, relleno 10px 16px, 14px.
- **Danger:** fondo rosa pálido `#fbe0e0` con texto vino `#8a1c1c`, sin sombra (solo en el Panel del equipo).

### Chips
- **Style:** píldora, fondo `fondo`, texto 13px 600; sobre el fondo de pantalla o en encabezados toman superficie blanca con sombra suave.
- **State:** activo en bugambilia con texto blanco. En el saludo, chips de vidrio blanco al 85% con 12px 600.
- **Por confirmar:** chip diminuto (10px 600) en crema con tinta crema para marcar datos sin verificar.

### Cards / Containers
- **Corner Style:** 26px.
- **Background:** superficie blanca, o un pastel de la familia (menta, lima suave, lavanda, crema, rosa).
- **Shadow Strategy:** ver The Blanco Flota, Pastel Descansa Rule.
- **Border:** ninguno.
- **Internal Padding:** 20px; separación entre tarjetas 14px.
- **Datos en rejilla:** relleno 16px, radio 24px, cifra en 30px/700; los fondos rotan menta, rosa, lavanda y blanco (este último con sombra).

### Inputs / Fields
- **Style:** fondo `fondo`, borde de 1.5px transparente, radio 18px, relleno 14px 18px, 16px de texto; placeholder en `tenue`.
- **Focus:** el borde se vuelve bugambilia y el fondo blanco; cursor de texto bugambilia.
- **Interruptor:** píldora de 50x30 gris `#e4dfe3` con perilla blanca de 24px; encendido en bugambilia, desliza en 200ms.

### Navigation
- **Barra inferior:** píldora blanca flotante a 12px del borde inferior, ancho de pantalla menos 28px (máx. 452px), sombra alta, 5 columnas. Cada sección es un icono de línea de 22px dentro de un círculo de 44px y una etiqueta de 10px 600 en `tenue`.
- **Activa:** el círculo se llena de bugambilia con icono blanco, sube 2px y lleva su resplandor; la etiqueta pasa a bugambilia. Transición 200ms.
- **Pestañas:** carril blanco en píldora con 5px de relleno; la pestaña activa es una píldora rosa con tinta rosa.

### Saludo (Signature Component)
Tarjeta de 30px con degradado a 135° de rosa a crema a lima (`#fde0ec` → `#fdeedd` → `#e8f4cc`), alto mínimo 196px, halo bugambilia. A la izquierda la línea de saludo (13px 600 en tinta rosa), el "¡Hola!" en display y tres chips de vidrio; a la derecha Bugui de 118px desbordando la esquina inferior. El mismo degradado (a 160°) es el fondo de la tarjeta para compartir (Wrapped). Es el único degradado del sistema.

### Acciones rápidas (Signature Component)
Cuatro círculos pastel de 64px con sombra suave e icono de línea de 26px en la tinta de su color, con la etiqueta debajo (12.5px 600). Al presionar, el círculo baja a `scale(.94)`.

### Anillo "Hoy" (Signature Component)
Dos anillos concéntricos de puntas redondas: exterior bugambilia sobre pista rosa (avance a la siguiente etapa de Bugui), interior lima sobre pista lima suave (días activos). Al centro la cifra en 22px/700. Al lado, datos con punto de color de 8px. Debajo, la semana en siete círculos de 36px: lima si hubo actividad, anillo bugambilia de 2px para hoy.

### Filas "Ahora"
Filas teñidas de 22px de radio con un círculo blanco al 85% de 40px para el icono, título 14.5px 600 y detalle en 13px; todo en la tinta del pastel. Flecha a la derecha al 70% cuando la fila es enlace.

### Bugui
La mascota SVG se anima solo en sus capas: flota (3.2s), parpadea (4.2s), mece flores (2.6s), saluda; reacciones únicas al comer, saltar o negar. Toda su animación se apaga con `prefers-reduced-motion` y con la opción "sin animaciones".

## Do's and Don'ts

### Do:
- **Do** usar bugambilia plena solo en botón principal, selección activa, foco y la palabra clave del título.
- **Do** emparejar cada pastel con su tinta (`rosa-tinta`, `crema-tinta`, `lavanda-tinta`, `lima-tinta`, `menta-tinta`) para texto e iconos.
- **Do** dar sombra suave a las superficies blancas y quitarla a las teñidas.
- **Do** hacer todo lo tocable en píldora (999px) o círculo, con al menos 40px de alto (44px en la barra y botones redondos).
- **Do** dibujar los iconos como línea de 24px de caja, trazo 1.8, puntas y uniones redondas, en `currentColor`.
- **Do** mantener visible el foco: contorno bugambilia de 3px con 2px de separación.
- **Do** respetar "letra grande", "sin animaciones" y `prefers-reduced-motion` en cualquier pantalla nueva.

### Don't:
- **Don't** volver al tablero plano de lima y negro con tarjetas iguales; ese mundo fue reemplazado.
- **Don't** usar texto blanco sobre lima; la lima lleva `texto`.
- **Don't** poner sombra sobre tarjetas pastel ni usar sombras duras desplazadas.
- **Don't** usar negro puro ni gris neutro; los neutros son ciruela cálidos.
- **Don't** añadir degradados fuera del saludo y la tarjeta para compartir.
- **Don't** cargar fuentes desde internet; Poppins vive en la app para funcionar sin conexión.
