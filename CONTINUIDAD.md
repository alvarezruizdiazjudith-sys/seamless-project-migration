# ATHENE · Continuar el diseño con otra herramienta

La versión 2.1.5 es el punto de partida de esta guía. Antes de cada nueva tarea, consultá la última versión de `main` y las solicitudes de cambios abiertas. Un enlace a una solicitud de cambios de GitHub (pull request o PR) permite revisar el trabajo de otra herramienta sin depender del historial de un chat.

## Cómo trabajar

1. Abrí únicamente el repositorio privado `alvarezruizdiazjudith-sys/seamless-project-migration` en la herramienta que elijas. Mantenelo privado. No compartas contraseñas, claves de firma, archivos de recuperación ni datos reales de salud.
2. Para un cambio de diseño, creá una rama a partir del último `main`, por ejemplo `diseno/agenda`. Si usás un agente de GitHub, pedile que abra un PR a `main`. El enlace de ese PR alcanza para retomar la revisión. No hace falta que lo fusiones.
3. Pedí capturas en claro y oscuro, pruebas con texto ampliado y una descripción de lo que cambió. Usá únicamente registros ficticios para las pruebas.
4. Para continuar con otra IA, pasale el enlace del PR y explicale qué aprobaste y qué falta. La otra IA necesita acceso al repositorio. Si una herramienta no puede escribir en GitHub, pedile un parche de los cambios de código y las capturas.
5. Una vez revisado, se puede integrar el cambio y preparar una nueva actualización firmada. La rama `descargas` contiene APK y capturas, no es la rama para editar código. La misma firma de Android es necesaria para actualizar sin desinstalar. Una copia de GitHub por sí sola no contiene la clave.

## Prompt completo para otra IA

[Abrir el encargo de diseño listo para copiar](PROMPT-DISENO.md). Si la herramienta tiene acceso al repositorio, podés pedirle que abra ese archivo directamente. Si querés trabajar una pantalla en particular, agregá tu consigna y la captura antes del texto.

## Texto breve para copiar

> Trabajá sobre la última versión de main en una rama nueva. Leé AGENTS.md y CONTINUIDAD.md. Primero mostrame propuestas visuales para la pantalla que te voy a indicar y esperá mi elección. Después implementá únicamente el diseño elegido. Conservá los flujos, datos, cifrado y funciones de accesibilidad. Usá español argentino. Probá en claro y oscuro, con anchos de 320, 390 y 430 px y con texto al 200 %. Incluí capturas con datos ficticios, lista de archivos, pruebas ejecutadas y límites de la verificación. Abrí un pull request sin fusionarlo y pasame el enlace. No publiques un APK ni cambies la firma.

## Mapa del proyecto

- La interfaz de Android se genera desde React en `src`. No reconstruyas la app en la carpeta Expo. Consultá [Android y pruebas](android/README.md) para conocer la compilación y los límites de verificación.
- La paleta, tipografías y estados están en `src/styles.css`. Los componentes comunes se encuentran en `src/components/primitives.tsx`. Usá los grabados botánicos existentes. Mantené la paleta marfil, borgoña, rosa empolvado y salvia, con flores visibles y proporcionadas.
- Inicio usa dos filas compactas para VPH y Endometriosis. Los seguimientos de Salud son independientes. El directorio de psicólogos usa tarjetas botánicas, filtros y favoritos. El Diario evita repetir campos y permite registrar ánimo y energía sin abrir un formulario.
- Desde 2.1.5, «Mi experiencia» se retiró. Los antiguos valores de estilo y etapa se aceptan al leer copias anteriores sin aplicarlos. Se mantiene «Seguimiento del ciclo» y se puede acceder a los síntomas adicionales sin declarar una etapa.
- Los turnos se editan en `src/components/health/controls.tsx`. La vista previa de Google Calendar está en `calendar-draft.tsx` y los cálculos en `src/lib/appointments.ts`. La apertura de Google requiere que la usuaria confirme. El título es «Turno personal». Las notas, el tipo de consulta y los resultados permanecen en ATHENE. No hay sincronización automática.
- Los avisos locales usan el puente de `android/Main.java` y `android/Reminder.java`. No incluyas información clínica en avisos, capturas, enlaces, registros de consola o analíticas. La app web de desarrollo usa almacenamiento local sin cifrado propio.
- Para una tarea visual conservá las rutas, la persistencia en `src/lib/actions.ts` y `src/lib/storage.ts`, los esquemas y la integración nativa. El proyecto está conectado con Lovable y la rama principal puede sincronizarse con su editor.
- Para verificar el código ejecutá `npx tsc --noEmit`, `npm test`, `npx eslint src` y `npm run build`. Comprobá también las pantallas afectadas. Distinguí pruebas web, pruebas simuladas del APK y pruebas en Android físico.
