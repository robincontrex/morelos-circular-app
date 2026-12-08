# Morelos Circular App: diseño

Fecha: 2026-12-08 · Equipo 5, Participación Ciudadana y Gobernanza (FCAeI, UAEM)
Estado: borrador para aprobación

## 1. Para qué es (la intención)

Morelos Circular es la campaña de participación ciudadana del equipo sobre el **eje transversal "Desarrollo sostenible"** del Plan Estatal de Desarrollo de Morelos 2025-2030. El Plan define ese eje como hacer que las acciones de gobierno sumen a las metas de la Agenda 2030 (ODS), y reconoce que "aún persiste la percepción ciudadana de que la responsabilidad de atender los problemas públicos es solo del Estado".

La app nace de lo que el equipo **vivió al practicar la participación ciudadana**:
- Quisieron abrir un punto de acopio por la vía formal, como lo haría cualquier ciudadano: llevaron oficios al secretario y al director de la FCAeI y **nadie respondió**. Hacerlo así es lento y te puedes quedar sin respuesta.
- El Reciclatón de mayo en el Parque Chapultepec tuvo poco tiempo, horarios cortos y quejas en Facebook, y como incentivo solo daba una plantita.
- En las entrevistas: en la UAEM, la gente no separa porque no sabe qué pasa con su basura, las vacaciones rompen el hábito y en Cuernavaca faltó motivación. En la Secretaría de Desarrollo Sustentable, la denuncia ciudadana es el mecanismo de participación.

**La idea central:** que la gente **se involucre**, no solo que se informe, porque así cambia la conciencia. La app tiene que ser **llamativa para estudiantes** ("que den ganas de descargarla") y a la vez cumplir los criterios de la profesora: practicar la participación ciudadana, dar a conocer qué hace el gobierno (qué instituciones atienden el tema y qué programas hay para la gente) y la atención ciudadana o recepción de demandas sociales.

Inspiración: **Ecolana** (puntos por reciclar, mapa de acopio) y **Olio** (comunidad).

## 2. Para quién

- **Cualquier persona en Morelos**, empezando por **Cuernavaca**.
- **Comunidad UAEM** como primer público: si vinculan su correo institucional, se desbloquean cosas de la universidad.

## 3. Metas, no metas y antimetas

**Metas**
- Que alguien con una duda ("¿dónde tiro esto?") la resuelva en segundos con una foto.
- Que un vecino pueda llevar un problema real (por ejemplo, la basura que cae a una barranca en Acapantzingo) hasta la autoridad correcta, con evidencia y respaldo de sus vecinos, sin saber de trámites.
- Dar a conocer qué hace cada institución y qué programas existen.
- Motivar con mascota, impacto, insignias y resumen para compartir.
- **Costo cero** para operarla.

**No metas (por ahora)**
- Publicarla en App Store o Google Play.
- Premios que cuesten dinero.
- Trueque o intercambio propio entre usuarios: se difunde el **Trueque Verde de la SDS**, que ya existe.
- Recordatorios, retos entre facultades y ranking (el equipo los descartó).
- Llamar automáticamente a una autoridad (los celulares no lo permiten; la app deja el botón listo).

**Antimetas (sería un fracaso aunque funcione)**
- Que parezca "otra app de reciclaje" sin relación con el gobierno ni con la participación.
- Reportes que las instituciones vean como chiste: anónimos, sin evidencia, de gente que no vive en la zona.
- Exponer a los vecinos: publicar nombres o domicilios de quienes firman.
- Que pida registrarse antes de dejarte hacer nada.
- Datos inventados o inflados.

## 4. Restricciones

- **Gratis:** solo servicios con nivel gratuito.
- **Español**, pensada primero para celular.
- **Privacidad:** no se guarda calle ni número de quien firma. El GPS solo confirma que la persona estaba en la zona.
- **Fotos al instante:** en reportes y bitácora, solo la cámara en ese momento, sin galería.
- Equipo sin experiencia programando: Claude construye; el equipo da contenido, prueba y decide.
- Datos legales e institucionales **verificados** antes de mostrarse como hechos.

## 5. Enfoques considerados

| Enfoque | A favor | En contra | Decisión |
|---|---|---|---|
| **A. App web instalable (PWA)** | Gratis, lista en días, iPhone y Android, cámara + GPS + IA reales, se comparte con QR | No está en las tiendas | ✅ **Elegida** por el equipo: es la única que funciona de verdad sin pagar |
| B. App de tiendas | "App de verdad" | Apple cobra unos 99 USD/año y Google 25 USD; revisión lenta, semanas | ❌ Cuesta dinero |
| C. Prototipo visual clicable | Lo más rápido | No toma fotos ni guarda nada | ❌ Sirve para enseñar, no para usar |

## 6. Qué hace la app

Cuatro secciones, cada una ligada a metas de los ODS (así se cumple el eje transversal):

| Sección | Funciones | Metas ODS |
|---|---|---|
| ♻️ **Aprende** | ¿Dónde va esto?, consejos de la mascota | 4.7, 12.8 |
| 🔄 **Recicla** | Mapa de acopio, puntos, tu impacto, insignias, resumen para Instagram | 12.5 |
| 📣 **Participa** | Reporte rápido, Haz que pase, ¿Quién hace qué? | 16.7, 11.6 |
| 👁 **Vigila** | Tablero público, bitácora por zona | 16.6, 16.10 |

### 6.1 ¿Dónde va esto? (Aprende)
- Tomas foto y la IA reconoce el objeto y dice **en qué bote va**, con el **código de 5 colores de la UAEM** (circular de 2022, según la entrevista):
  - **verde:** orgánicos, solo restos de frutas y verduras;
  - **amarillo:** papel y cartón limpios;
  - **blanco:** otros valorizables (vidrio, aluminio, latas, plásticos 2 y 4);
  - **azul:** PET;
  - **gris:** no valorizables.
- Alternativa sin foto: **buscar escribiendo** ("vaso de café").
- Muestra también **a dónde va después** (acopio, reciclaje o composta), porque eso es lo que más falta según la UAEM.
- Se usa solo cuando hay duda; no es obligatorio escanear todo.

### 6.2 Mapa de acopio (Recicla)
- Puntos donde se puede entregar **cualquier día**: puntos fijos, tiendas con acopio y eventos como Reciclatón, Llantatón y Ponte Pilas, con qué reciben, horario y fechas.
- Incluye los **programas de economía circular de la SDS** (Trueque Verde, Llantatón, Ponte Pilas, Parques Raíces).

### 6.3 Puntos, impacto, insignias y resumen (Recicla)
- **Puntos** por entregas registradas.
- **Tu impacto:** kilos reciclados y equivalencias, comparados con el promedio del Plan (1.1 kg de basura por persona al día; verificar en el PED).
- **Insignias por niveles** ("Separador novato", "Héroe del PET", "Guardián de la barranca").
- **Resumen para Instagram** tipo "Wrapped": imagen lista para historias.
- **Premios sin costo:** accesorios para la mascota, códigos de promoción públicos (revisar que estén vigentes), descuentos de negocios aliados a cambio de aparecer en la app, constancias de la UAEM y rifas de cosas donadas.

### 6.4 La mascota
- Un personaje con **piel de botella de plástico** (transparente, la etiqueta como ropa, la taparrosca como gorrito), para que se note el reciclaje. Diseño propio, sin copiar personajes de otras películas.
- Propuesta a validar: conforme reciclas, la botella **se transforma en maceta y le crece una bugambilia**, conectada con el logo y con "transforma Morelos".
- Crece cuando participas y se marchita si la abandonas, como una racha. Da consejos en "Aprende".
- **La usuaria mandará un dibujo de referencia del estilo.** Mientras, se usa una imagen provisional.

### 6.5 Reporte rápido (Participa)
1. Foto al instante. La IA identifica el tipo de residuo: escombro, bolsas, llantas, etc.
2. El GPS ubica el lugar y detecta qué hay cerca (escuela, kínder, barranca).
3. Si **hoy no pasa el camión** en esa zona, lo marca.
4. Según el **municipio donde estás**, dice a quién le toca y deja listo el botón para **llamar**, con un resumen de qué decir. En Cuernavaca es el 777 310 00 00 (boletín del Ayuntamiento de marzo de 2026; confirmar que siga vigente). Otros municipios se agregan conforme se investiguen.
5. La foto se guarda en la **bitácora de la zona**.

### 6.6 Haz que pase (Participa)
Solicitudes vecinales con evidencia, para que lo que vivió el equipo (oficios sin respuesta) se vuelva visible y colectivo.
1. **Propones** algo, con foto, ubicación y categoría (por ejemplo, "contenedor con tapa lejos de la barranca" o "Adopta tu barranca").
2. **Bitácora de evidencia:** fotos al instante, con fecha, hora y ubicación automáticas. La app resume: "18 registros en 6 semanas, siempre martes y jueves, a 80 m de un kínder".
3. **Firmas verificadas de vecinos:** nombre completo y firma con el dedo. La cuenta está verificada y el GPS confirma que la persona estaba en la zona al firmar. **No se pide calle ni número.**
   - **No hay meta fija** de firmas. Se muestra la proporción, por ejemplo "12 vecinos de la zona respaldan", para que una colonia chica también pueda.
   - Al público solo se le muestra **cuántos** firmaron.
   - Cada firmante elige si su nombre aparece en el oficio o solo cuenta como número. **Por defecto, solo cuenta.**
4. **Guía: ¿a quién le toca y qué se pide?** Autoridad, oficina, horario y qué llevar, según el tipo de problema. Sugiere **ir con el ayudante municipal** de la colonia (por ejemplo, Acapantzingo tiene ayudantía), que puede presentarlo a nombre de todos.
5. **Oficio en PDF** armado: dirigido a la autoridad correcta, con la propuesta, el resumen de evidencia, "X vecinos verificados de la zona respaldan" y la opción de **pedir reserva de identidad** (LGEEPA art. 190 permite pedir que se guarde en secreto el nombre de quien denuncia; una denuncia formal no puede ser totalmente anónima).
6. Solo **una persona entrega** el oficio y pone un medio de contacto (correo o teléfono, no su domicilio).
7. Subes foto del **acuse con sello**. La app lee la fecha y arranca un **contador público**: "15 días sin respuesta".
8. Si no hay respuesta, sugiere el siguiente paso: un segundo oficio que recuerde el derecho de petición (art. 8 constitucional) o llevarlo a otra instancia.
9. Cuando responden, se publica la respuesta y el estado ("Aprobada" o "Rechazada") y, si se hizo, el antes y después.
10. Incluye organizar una **jornada de limpieza**, con botón "Voy" y turnos, como plan de acción y no solo queja.
- **Moderación:** alguien del equipo revisa las propuestas para evitar groserías y spam.

### 6.7 ¿Quién hace qué? (Participa)
- Qué hacen la **SDS**, la **PROPAEM** (Procuraduría de Protección al Ambiente del Estado), el **Ayuntamiento** (recolección, Servicios Públicos), la **CONAGUA** (cauces federales), el **PROGAU** y la Coordinación de Desarrollo Sustentable de la UAEM, y las **ayudantías municipales**.
- Programas a los que la gente puede entrar: Trueque Verde, Llantatón, Ponte Pilas, Parques Raíces, adopción de espacios públicos, Presupuesto Social Ciudadano, jornadas de limpieza y Promotores Ambientales de la UAEM.
- Todo dato marcado como **verificado** o **por confirmar**.

### 6.8 Tablero público (Vigila)
- Kilos reciclados, reportes recibidos y atendidos, solicitudes con días sin respuesta, por municipio, colonia o facultad. Es Gobierno Abierto y la evaluación del ciclo de políticas públicas.

### 6.9 Panel para instituciones y para el equipo
- El equipo modera, administra premios, carga puntos de acopio y programas, y registra entregas.
- Las instituciones que se sumen pueden responder reportes y solicitudes dentro de la app.

### 6.10 Cuentas
- **Sin cuenta:** ¿Dónde va esto?, mapa, ¿Quién hace qué? y tablero.
- **Con cuenta** (para puntos, mascota, reportar y firmar): entrar con **Google** o **correo con código**. El SMS se descarta porque cuesta dinero.
- **Vinculación UAEM:** correo institucional con código. Desbloquea constancias y lo propio de la universidad.

## 7. Lo que ya está decidido sobre el cómo

- App web instalable (PWA): móvil primero, español, ícono en la pantalla de inicio, compartible con QR.
- Solo servicios gratuitos.
- Cámara en vivo (sin galería) para reportes y bitácora.
- GPS para ubicar, detectar municipio y verificar firmas.
- IA para reconocer fotos.
- El oficio se genera en PDF.
- Identidad visual: los colores y la tipografía de la presentación (negro #0A0A0A, verde lima #C4FF8F, blanco, grises; Telegraf o una gratuita parecida), el logo de la bugambilia y el lema "Separa hoy, transforma Morelos".

## 7.2 Dirección visual (referencias de la usuaria, 2026-12-08)

- **Mascota "guardián":**
  - redonda, gordita y adorable, con ojos grandes y brillantes, al estilo de las referencias (mascota de @aokulova y la de Foku), **pero diseño propio**;
  - su cuerpo es **translúcido como una botella de PET**, con brillos y la taparrosca como gorrito; lleva una **bugambilia** en la cabeza que florece conforme reciclas;
  - es la guardiana de Morelos: protege las barrancas;
  - poses: saludo, con megáfono (para Participa) y feliz o triste.
- **Pantalla de inicio estilo Foku:**
  - saludo y fecha;
  - tarjeta grande con la mascota y un globo de diálogo;
  - dos indicadores ("Ánimo" y "Kilos este mes");
  - un botón principal ("¿Dónde va esto?");
  - abajo, "Lo de hoy": eventos cercanos y solicitudes que esperan respuesta.
- **Estilo de interfaz:**
  - **vidrio esmerilado tipo iPhone**: tarjetas translúcidas con desenfoque del fondo (`backdrop-filter`), bordes suaves y esquinas muy redondeadas;
  - paleta de bosque oscuro como la referencia MOSS: verdes profundos, negro y el **verde lima #C4FF8F** de la marca en botones y acentos;
  - fondos con fotos o degradados de naturaleza de Morelos.
- **Mapa en 3D real:**
  - mapa vectorial con inclinación y edificios en 3D (MapLibre con mosaicos gratuitos de OpenFreeMap) y relieve del terreno si el rendimiento lo permite;
  - sigue siendo un mapa real con calles y ubicaciones verdaderas;
  - la ruta o los puntos se marcan en lima, como en la referencia.
- Navegación inferior: **Inicio, Aprende, Recicla, Participa, Vigila**; el perfil va en el avatar de arriba.

## 8. Lo que se deja al constructor

- Tecnologías concretas dentro del nivel gratuito. Sugerencias:
  - Supabase para base de datos, cuentas y fotos;
  - Vercel o Netlify para publicarla;
  - Gemini API (nivel gratuito) para reconocer fotos, llamada desde el servidor para no exponer la clave;
  - Leaflet con OpenStreetMap para mapas;
  - generar el PDF en el celular.
- Cómo detectar escuelas o barrancas cercanas (por ejemplo, datos de OpenStreetMap).
- Cómo registrar entregas en acopio. Propuesta: QR en el punto + el encargado captura los kilos desde el panel.
- Cómo guardar los días de recolección por colonia. Propuesta: los registran los vecinos.
- Aviso de privacidad, incluido que el nivel gratuito de la IA puede usar las fotos para mejorar el servicio.
- El orden de construcción por etapas.

## 7.1 Fecha y forma de entrega (respuesta de la usuaria, 2026-12-08)

- **Se necesita descargable para el 2026-12-09**, de preferencia como **APK** de Android. Se quiere **completa**, con todo lo de este documento, no una versión recortada.
- Ruta para cumplirlo gratis:
  - app web instalable publicada en **GitHub Pages**; la usuaria ya tiene cuenta de GitHub;
  - **APK** generado desde esa dirección con **PWABuilder**, gratis y sin tienda;
  - en iPhone se instala desde Safari con "Agregar a inicio".
- **Cuentas que debe crear la usuaria** (Claude no crea cuentas):
  - **Supabase**, gratuita: base de datos, inicio de sesión y fotos;
  - una **clave de Google AI Studio** (Gemini, gratuita) para reconocer fotos. Va guardada en el servidor de Supabase, nunca dentro de la app.
- **Aliados:** ninguno ha confirmado formalmente. Por eso:
  - las entregas en acopio, las respuestas de instituciones, los premios y las constancias se operan desde el **panel del equipo**;
  - cuando una institución se sume, se le da acceso a ese mismo panel.
- **Apoyo que ya ofreció la Coordinación de Desarrollo Sustentable de la UAEM** (entrevista del 2026-12-02):
  - [10:19] ve viable recibir propuestas ciudadanas;
  - [30:42-33:58] servicio social, el programa **Promotores Ambientales** (capacitación semestral con constancia de unas 20 horas), talleres, recorridos y material de separación;
  - [35:22] compartir el material del proyecto en sus redes y colaborar el siguiente semestre.
  - La app lo muestra como **programas a los que puedes entrar**, sin presentarlo como alianza firmada.

## 8.1 Decisiones tomadas por Claude (revisables)

- **Zona de un vecino:** círculo de 500 m alrededor de la propuesta. Basta con estar ahí por GPS una vez al firmar. Se acepta que el GPS del navegador se puede falsear; la seriedad la dan la cuenta verificada, el nombre, la firma y la bitácora de evidencia.
- **Qué es público:**
  - Las propuestas se publican **después** de que el equipo las aprueba; la moderación es un filtro, no una limpieza posterior.
  - Reportes y fotos de la bitácora se muestran **sin el nombre** de quien los hizo, y solo después de la moderación. Quien modera rechaza fotos con caras o placas visibles.
- **Separación según quién y dónde:** el código de 5 colores de la UAEM se muestra si la persona está en un campus de la UAEM (por GPS) o tiene su cuenta UAEM vinculada. Fuera de la UAEM se muestra la separación del municipio; la de Cuernavaca hay que investigarla y confirmarla. Si no se conoce, se da una guía general: orgánico, reciclable y sanitario o no valorizable.
- **Responsable de los datos personales:** el Equipo 5 de Morelos Circular, con un correo de contacto del equipo. Los datos se borran si la persona lo pide.
- **Escala esperada:** de decenas a unos cientos de usuarios al principio. Se busca primero en un catálogo propio y solo se llama a la IA si el objeto no está ahí.

## 9. Riesgos conocidos

- Los niveles gratuitos tienen límites: la base de datos se pausa sin uso, el envío de correos es limitado y la IA tiene un tope de usos diarios.
- Datos institucionales que pueden cambiar (teléfonos, titulares). Hace falta una forma fácil de actualizarlos.
- Moderación y respuesta: sin alguien que modere, "Haz que pase" se puede llenar de spam.
- Promos de terceros que caducan.

## 🔗 Relacionado

En la bóveda de Obsidian:
- proyectos/campana-participacion-ciudadana
- research/desarrollo-sustentable-gobernanza-morelos
- research/entrevista-desarrollo-sustentable-uaem
- resources/rubricas-participacion-ciudadana
