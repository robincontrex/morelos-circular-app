# Cómo dejar funcionando Morelos Circular (gratis)

Son unos 20 minutos. Solo se hace una vez.

## 1. Crear la base de datos (Supabase)
1. Entra a https://supabase.com y crea tu cuenta gratis (puedes usar tu cuenta de GitHub).
2. Da clic en **New project**.
   - Nombre: `morelos-circular`
   - Contraseña de la base de datos: inventa una y guárdala.
   - Región: la más cercana, por ejemplo *East US*.
3. Espera a que termine de crearse (1 o 2 minutos).

## 2. Crear las tablas
1. En el menú izquierdo abre **SQL Editor**.
2. Da clic en **New query**.
3. Pega **todo** el contenido de `supabase/schema.sql` y da clic en **Run**. Debe decir *Success*.
4. Haz otra consulta nueva con el contenido de `supabase/seed.sql` y da clic en **Run**. Esto carga los puntos de acopio y los premios iniciales.

## 3. Activar el inicio de sesión
1. Ve a **Authentication → Sign In / Providers**.
2. **Email** ya viene activo. Así es como funciona el código por correo.
3. Ve a **Authentication → URL Configuration**:
   - En **Site URL** pon `https://robincontrex.github.io/morelos-circular-app/`.
   - En **Redirect URLs** agrega la misma dirección y también `http://localhost:5174` (para probar en tu compu).
4. No hace falta tocar los correos. Supabase ya no deja editarlos sin un servidor de correo propio (SMTP), y su correo de fábrica trae un enlace. La app entra con ese enlace: hay que abrirlo en el mismo teléfono o navegador donde se pidió. Si algún día configuras SMTP, puedes agregar `{{ .Token }}` a la plantilla y la app también acepta el código de 6 dígitos.
5. Opcional: entrar con Google. Requiere crear credenciales en Google Cloud (es gratis, pero son más pasos). Si no lo activas, el botón de Google no va a funcionar, pero el código por correo sí.

> El correo gratuito de Supabase manda pocos correos por hora. Si mucha gente se registra al mismo tiempo, algunos tendrán que esperar unos minutos.

## 4. Conectar la inteligencia artificial (Gemini, gratis)
1. Entra a https://aistudio.google.com/apikey con tu cuenta de Google.
2. Da clic en **Create API key** y cópiala. **No la compartas con nadie.**
3. En Supabase ve a **Edge Functions → Secrets**.
4. Agrega un secreto con nombre `GEMINI_API_KEY` y pega tu clave como valor.
5. En **Edge Functions** da clic en **Deploy a new function → Via Editor**.
6. Ponle de nombre `ia`, borra el código de ejemplo y pega el contenido de `supabase/functions/ia/index.ts`.
7. Da clic en **Deploy**.
8. En la configuración de la función **apaga** "Verificar JWT con secreto heredado" (Verify JWT). Los proyectos nuevos de Supabase firman las sesiones con claves nuevas (ECC) y ese interruptor solo acepta las del secreto viejo, así que bloquearía a todos. No queda abierta: la propia función revisa con `getUser` que la persona tenga cuenta y le pone un límite de 30 fotos al día, para que nadie gaste la cuota gratis de Gemini.

## 5. Conectar la app con Supabase
1. En Supabase da clic en **Connect** (arriba) o ve a **Project Settings → API Keys**. Copia el **Project URL** y la clave **publishable** (empieza con `sb_publishable_`) o, si te aparece, la **anon public**.
   - Estas dos sí pueden ser públicas: la seguridad la dan las reglas de la base de datos.
   - **Nunca** copies la clave **secret** ni la **service_role**.
2. En GitHub abre el repositorio `morelos-circular-app` y ve a **Settings → Secrets and variables → Actions → New repository secret**. Crea estos dos:
   - `VITE_SUPABASE_URL`, con el Project URL;
   - `VITE_SUPABASE_ANON_KEY`, con la anon key.
3. Ve a **Actions → Publicar en GitHub Pages → Run workflow**. En 1 o 2 minutos la app queda actualizada.

## 5b. Probar en tu compu antes de publicar (opcional)
1. En la carpeta de la app crea un archivo `.env.local` con:
   ```
   VITE_SUPABASE_URL=tu Project URL
   VITE_SUPABASE_ANON_KEY=tu clave publishable o anon
   ```
2. Corre `npm run dev` y abre `http://localhost:5174`. Este archivo no se sube a GitHub.

## 6. Hacerte del equipo (para usar el panel)
1. Abre la app y crea tu cuenta con tu correo.
2. En Supabase, en **SQL Editor**, corre esto con tu correo:
   ```sql
   update perfiles set rol = 'equipo'
   where id = (select id from auth.users where email = 'TU_CORREO_AQUI');
   ```
3. Cierra sesión y vuelve a entrar. En **Mi perfil** te aparece **Abrir panel del equipo**.
   - Repite este paso con cada integrante del equipo.
   - Para una institución usa `rol = 'institucion'`: podrá responder reportes y solicitudes.

## 7. El APK para Android
1. Entra a https://www.pwabuilder.com.
2. Pega la dirección `https://robincontrex.github.io/morelos-circular-app/` y da clic en **Start**.
3. Da clic en **Package for stores → Android → Generate**.
   - Package ID: `io.github.robincontrex.morelos`
   - App name: `Morelos Circular`
4. Descarga el .zip. Adentro viene el `.apk`, que se puede instalar en cualquier Android (hay que permitir "instalar apps de origen desconocido").
5. En iPhone no hay APK: abre la dirección en Safari y elige **Compartir → Agregar a inicio**.

## Si algo falla
- **"Sin conexión con el servidor":** el proyecto gratuito de Supabase se pausa si pasa una semana sin uso. Entra a Supabase y da clic en **Restore project**.
- **La IA no reconoce fotos:** revisa que el secreto `GEMINI_API_KEY` esté bien escrito y que la función `ia` esté desplegada. Mientras tanto, la búsqueda escribiendo sigue funcionando.
