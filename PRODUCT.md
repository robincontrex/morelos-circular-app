# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Vecinos de Cuernavaca (gente de las colonias) y estudiantes de la UAEM. Usan la app en el celular, de pie y con prisa: al tirar algo, al pasar por un acopio, al ver un tiradero o una quema en su colonia.

## Product Purpose
Morelos Circular es la app de la campaña de participación ciudadana del Equipo 5 (FCAeI UAEM). Ayuda a separar bien la basura (¿dónde va esto?), a encontrar dónde llevar reciclables, a juntar puntos por lo que entregas, a reportar problemas ambientales a la autoridad correcta y a seguir propuestas ciudadanas hasta que haya respuesta. Éxito: que la gente recicle más y que sus reportes lleguen a quien los debe atender.

## Positioning
Combina reciclaje y participación ciudadana en un solo lugar, con datos verificados de Cuernavaca (ayudantías, PROPAEM, centros de acopio con fuente) y una mascota, Bugui, que crece con lo que reciclas.

## Operating Context
- Los puntos se ganan en acopios de la campaña: el equipo escanea el QR del usuario (Mi impacto) desde el Panel; 10 puntos por kilo.
- Reportes rápidos con foto, colonia detectada y ruta a la autoridad (llamar, correo, copiar, folio).
- Tablero público (Vigila) con reportes y propuestas.
- Primera entrada: bienvenida con avatar inclusivo, colonia y opciones de accesibilidad.

## Capabilities and Constraints
- PWA React 19 + Vite, HashRouter, Supabase (RLS, Edge Function `ia` con Gemini). Se publica en GitHub Pages y se empaquetará como APK.
- Entrega del proyecto: 2026-12-09.
- Español de México, claro y sencillo.

## Brand Commitments
- Nombre: Morelos Circular. Mascota: Bugui (bugambilia), con etapas, ánimo y accesorios.
- Colores de la campaña: verde lima y bugambilia (confirmado por el usuario el 2026-12-08: mantener estos colores con un estilo suave y amigable).

## Evidence on Hand
Datos verificados en `src/data` (instituciones, programas, teléfonos, puntos de acopio con fuente). No inventar cifras, testimonios ni centros.

## Product Principles
- Útil en 10 segundos: la acción principal siempre a un toque.
- Solo datos verificables; lo que no está confirmado se marca.
- Cercano y amable, nunca regañón.
- Accesible para personas con discapacidad.

## Accessibility & Inclusion
Opciones de letra grande, sin animaciones y lectura en voz alta; avatar inclusivo (silla de ruedas, bastón, muletas, prótesis, auxiliar auditivo); foco visible; áreas táctiles amplias; respetar prefers-reduced-motion.
