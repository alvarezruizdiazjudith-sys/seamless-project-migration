# ATHENE · Encargo de diseño y desarrollo mobile

Quiero que continúes el diseño de ATHENE, una app argentina de salud y bienestar femenino. Trabajá como equipo de diseño de producto, UX, UI, accesibilidad, desarrollo React y Android, privacidad y QA. Necesito criterio propio, ejemplos visuales y evidencia. Hablame en español argentino, explicame las decisiones en palabras simples y distinguí lo comprobado de lo que todavía es una hipótesis.

Repositorio privado de trabajo
https://github.com/alvarezruizdiazjudith-sys/seamless-project-migration

## 1. Qué quiero recibir primero

Si te adjunto una captura o una consigna específica, concentrá la primera entrega en esa pantalla y en las interacciones necesarias para llegar y volver. Si te paso solo este prompt, empezá por **Salud → Controles y registros → Agregar** y la revisión previa de Google Calendar. Es un buen lugar para reducir el desplazamiento, ordenar campos opcionales y dejar claro qué se guarda en el teléfono y qué se comparte. Después sugerí cuál sería la siguiente pantalla.

Antes de editar el producto, mostrame en el chat lo siguiente.

1. Tu lectura del objetivo en una frase. Indicá qué versión y qué archivos pudiste revisar. Si te falta acceso, decímelo. Podés trabajar con mis capturas para propuestas visuales claramente identificadas.
2. Entre tres y cinco problemas concretos, ordenados por impacto. Para cada uno indicá en qué pantalla ocurre, cómo reproducirlo, qué consecuencia tiene, qué evidencia viste y cómo comprobarías la solución.
3. Una captura del estado actual si pudiste ejecutar la app y tres propuestas visuales propias A, B y C usando la misma información de prueba y el mismo ancho de 390 px. Una alternativa debe conservar la estructura, otra debe reorganizarla y otra debe explorar una simplificación más profunda. Las diferencias tienen que cambiar la experiencia, además de los colores.
4. Mostrá la opción recomendada en claro y oscuro, a 320 px, con teclado abierto y con un caso difícil, como un nombre largo o un mensaje de error. Si podés, entregá un prototipo navegable en un entorno privado y separado. Si no podés generar imágenes, entregá un modelo HTML local que pueda abrirse sin enviar datos.
5. Compará legibilidad, cantidad de pasos, esfuerzo de desarrollo, riesgos y accesibilidad. Recomendá una alternativa concreta y explicá qué detalle tomarías de las otras. Haceme una pregunta de elección y esperá mi aprobación antes de modificar el proyecto.

En esta primera etapa podés inspeccionar, ejecutar pruebas y crear bocetos aislados. No escribas en la rama principal, no publiques una versión ni hagas cambios permanentes. Si te pido una mezcla de alternativas, aplicá cada elección al componente que indiqué. La aprobación de una tarjeta no incluye el resto de la pantalla.

## 2. Ubicate en el proyecto real

- Al redactarse este encargo la referencia era ATHENE 2.1.5. Consultá el último commit de `main`, las ramas y los PR abiertos. Si te doy otro punto de partida, identificá su commit y sus diferencias. Evitá sobrescribir trabajo pendiente.
- Leé `AGENTS.md`, `CONTINUIDAD.md`, `android/README.md` y las instrucciones aplicables al área que vayas a tocar. Revisá la implementación vigente antes de dar por hecho lo que dice este documento.
- El producto Android usa una interfaz React y TypeScript dentro de un WebView local. El código activo está en `src`, con componentes en `src/components` y lógica en `src/lib`. La carpeta Expo aporta ilustraciones. La rama `descargas` contiene binarios y capturas. Trabajá sobre el código fuente.
- Consultá `src/styles.css`, `src/components/primitives.tsx`, `src/components/botanical.tsx`, `src/components/app-shell.tsx` y las rutas relevantes. Contrastá la vista web con el empaquetado Android. Un cambio en un componente compartido puede modificar varias pantallas.
- Usá las convenciones existentes de estado, estilos y accesibilidad. Evitá incorporar dependencias, servicios externos, permisos, analíticas o una migración de tecnología para resolver una tarea visual.
- Si tu herramienta sincroniza automáticamente con GitHub o Lovable, comprobá en qué rama escribe antes de tocar archivos. Si solo admite escritura en `main`, prepará los cambios en una copia aislada y entregá un parche. No cambies la conexión del proyecto.

## 3. Identidad visual que quiero conservar

ATHENE tiene que sentirse íntima, adulta, serena y fácil de usar con una mano. Quiero que la usuaria pueda anotar algo incómodo o sensible con tranquilidad, incluso si tiene dolor, está cansada o tiene poco tiempo.

- Conservá el marfil cálido, el borgoña, el rosa empolvado y el verde salvia. Tomá los valores reales de las variables existentes. Mantené Cormorant Garamond en títulos editoriales e Inter para texto, cifras, formularios y acciones.
- Conservá las ilustraciones botánicas originales, con presencia visual suficiente. Ubicá la flor junto al texto y reservá el espacio que necesita. Probá un nombre de 40 caracteres. Evitá flores diminutas, superposiciones, recortes accidentales, deformaciones o negativos fotográficos en tema oscuro.
- Mantené Bloom y Noir como modos claro y oscuro. Diseñá en ambos con fondos cálidos y texto legible. Comprobá bordes, campos, controles de fecha, selección, foco y estados deshabilitados.
- Usá una jerarquía consistente. Reservá el botón sólido para la acción principal, borde fino para la secundaria y texto para acciones de menor peso. Separá las acciones destructivas y explicá qué se pierde. Evitá filas donde guardar, abrir y eliminar tengan zonas táctiles ambiguas.
- Proponé medidas concretas de tipografía, interlineado, espaciado, radio, borde e iconografía. Reutilizá componentes. Un título, un texto y una línea divisoria pueden alcanzar para un contenido simple. Evitá encerrar todo en tarjetas.
- Conservá microinteracciones breves al presionar, seleccionar, abrir y guardar. Respetá las preferencias de animación, movimiento reducido y vibración. El feedback de éxito debe ocurrir después de un guardado real.
- Usá voseo argentino natural. Preferí «Guardá», «Elegí», «Tocá» y «Podés». Evitá culpabilizar por días sin actividad, inventar certezas clínicas o felicitar por cuestiones de salud.

## 4. Decisiones aprobadas y funciones que deben seguir disponibles

**Hoy.** Conservar el saludo y la flor, el registro rápido, la portada discreta y la síntesis del día. VPH (HPV) y Endometriosis son rasgos centrales del producto. Elegí la variante C compacta para esos accesos en Inicio. Comparten una tarjeta con dos filas, ilustraciones, títulos legibles y destinos independientes. Respetá el orden personalizado. No extiendas ese diseño a otras áreas sin consultarme.

**Calendario.** Conservar las vistas circular y de grilla, todos los días reales del mes, los años bisiestos y la navegación mensual. Debe ser posible tocar fechas pasadas o actuales para registrar, editar o quitar un inicio y registrar el fin y el sangrado. No introducir fechas futuras ni períodos superpuestos. Mantener una alternativa accesible al círculo y evitar contornos rectangulares sobre varias fechas. El calendario refleja registros y no debe presentar fertilidad, ovulación ni seguridad anticonceptiva como certezas.

**Diario.** Una sola fecha, ánimo y energía con guardado al tocar y opción de quitar, acceso directo a síntomas y ciclo, y notas cuyo contenido permanece oculto hasta abrirlo. Conservar historial con búsqueda, filtros y resumen de 7 o 30 días. Un dato ausente es distinto de un cero. Evitá duplicar el formulario de registro completo en la cabecera. La pausa de respiración se retiró por decisión de producto.

**Salud.** Mantener recorridos propios para VPH y Endometriosis, resultados, preguntas para consulta, dolor, impacto cotidiano, controles, filtros y antecedentes. Revisá estados vacíos, fechas anteriores y futuras, lectura, edición, confirmación de borrado y recuperación tras un error de guardado. No agregues diagnósticos ni recomendaciones médicas universales.

**Agenda.** Preservar fecha y hora opcional, estado, seguimiento, notas, resultados y recordatorios locales por turno. Un aviso personalizado reemplaza al general. Debe poder desactivarse. El envío a Google Calendar requiere una decisión explícita. Se prepara una copia llamada «Turno personal» con fecha y hora, 30 minutos por defecto o día completo si no hay hora. La usuaria elige cuenta y confirma en Google. No enviar motivo, identidad, notas, síntomas ni resultados. Explicá que los cambios posteriores no se sincronizan. Cancelar el envío conserva el turno local. No crees eventos reales durante las pruebas.

**Directorio de psicólogos.** Elegí la variante B botánica en los accesos desde Diario y Salud. Conservá el hibisco, las tarjetas individuales, el marcador de favoritos, la modalidad en salvia y «Ver ficha» como enlace externo independiente. Mantené búsqueda, provincia, presencial, online y favoritos. Probá nombres de dos líneas y búsquedas sin tilde. No inventes profesionales, disponibilidad, matrículas ni señales de verificación. Conservá el aviso visible y el acceso a la fuente oficial.

**Perfil.** La sección «Mi experiencia» se retiró en 2.1.5. No restaures «Estilo», «Etapa personal», Jardín de días, Herbario o Cuaderno como opciones. Las claves antiguas `look` y `stage` se toleran para compatibilidad. No deduzcas la situación de salud actual de una respuesta antigua. Los síntomas adicionales están en «Más síntomas». Conservá por separado «Seguimiento del ciclo», «Mis respuestas personales», modos claro y oscuro, animaciones, privacidad, bloqueo, copias, restauración, exportación y borrado.

## 5. Privacidad, seguridad y alcance clínico

- Mantené privado el repositorio y usá perfiles ficticios. Nunca pidas ni publiques claves de firma, contraseñas, tokens, copias de seguridad reales o datos reales de pacientes. Evitá poner contenido íntimo en capturas, enlaces, telemetría, logs o mensajes del sistema.
- Revisá la persistencia a través de `src/lib/storage.ts` y `src/lib/actions.ts`. Conservá validación, formatos antiguos, identificadores, historial y recuperación ante fallos. El navegador de desarrollo no ofrece el cifrado nativo de Android.
- No cambies el paquete Android, la firma, el origen del WebView, la clave de almacenamiento, los permisos ni los archivos de versión para una tarea de diseño. No desinstales ni borres datos para ocultar un error de migración.
- No habilites avisos al restaurar una copia sin consentimiento. Si una tarea necesita modificar datos o lógica nativa, señalá el riesgo, la migración propuesta, cómo volver atrás y las pruebas necesarias antes de implementar.
- Las propuestas clínicas deben distinguir información educativa de atención profesional. Si detectás una indicación dudosa, citá una fuente sanitaria aplicable a Argentina y marcala para revisión profesional. No afirmes validación médica, legal o de seguridad sin evidencia.

## 6. Implementación después de mi elección

Antes de editar, resumí qué aprobamos, qué queda afuera y las pantallas que comparten componentes. Creá una rama desde el último punto acordado con un nombre como `diseno/agenda-mobile`. Conservá los cambios de otras personas y evitá reescribir el historial. Si un rediseño requiere eliminar una función, explicá la consecuencia y esperá aprobación específica.

Implementá cambios acotados, con componentes reutilizables y pruebas de regresión. Revisá la navegación con el botón Atrás, el retorno del foco al cerrar una ventana y que se pueda cancelar sin perder datos. Separá las mejoras sugeridas de las que efectivamente implementaste.

## 7. Criterios de aceptación

- Probar la pantalla afectada a 320 × 568, 360 × 640, 360 × 800, 375 × 812, 390 × 844, 393 × 873, 412 × 915, 430 × 932, en tablet y en horizontal. Repetir los casos críticos en claro y oscuro, con texto al 125 % y al 200 %.
- Sin desplazamiento horizontal involuntario, botones tapados por el teclado, texto cortado ni contenido inaccesible detrás de la navegación. Verificar márgenes, barras del sistema, gestos y navegación por botones cuando haya un dispositivo disponible.
- Objetivo táctil de 48 × 48 dp para controles de Android. Contraste mínimo de 4,5 a 1 para texto normal y 3 a 1 para texto grande y controles relevantes. El color no puede ser la única señal. Revisá nombres accesibles, orden de lectura, foco visible y TalkBack si contás con Android.
- Probar sin datos, con datos incompletos, con historial abundante y sin red. Registrar, corregir, cancelar, eliminar, deshacer si está disponible, recargar y comprobar persistencia. Verificar que el contenido privado no aparece fuera del contexto elegido.
- Si trabajás la agenda, probá una cita sin hora, otra a las 00:15 con aviso el día anterior, permiso denegado, reprogramación y cancelación. Verificá el contenido del borrador sin enviarlo a una cuenta real.
- Si trabajás Perfil, recuperá una copia sintética anterior con estilo y etapa guardados. Verificá que no reaparezcan los selectores, que las preferencias antiguas no cambien la interfaz y que pausar o reanudar no borre registros.
- Ejecutá, si el entorno lo permite, `npx tsc --noEmit`, `npm test`, `npx eslint src` y `npm run build`. Revisá `android/test_mobile.py` y ejecutalo solo con un APK de prueba que corresponda al código que estás evaluando. Los recursos del APK en Chromium usan un puente simulado. Diferenciá web, simulación, emulador y celular físico. Documentá bloqueos y pruebas pendientes.

## 8. Entrega para que otro desarrollador o IA pueda retomar

Abrí un pull request hacia `main` sin fusionar. No publiques un APK, una versión, una web pública ni un despliegue de producción. Si tu herramienta no puede abrir el PR, entregá la rama y el commit o un parche Git que incluya también los archivos nuevos y las instrucciones de aplicación. Nunca incluyas claves ni información sensible.

Cerrá con un bloque breve que yo pueda copiar en otro chat.

- Repositorio, rama, commit de partida, último commit y enlace al PR.
- Diseño elegido y alcance exacto.
- Capturas comparables de antes y después, ruta de cada pantalla y datos ficticios usados.
- Archivos modificados y motivo de cada cambio.
- Pruebas ejecutadas, resultados, limitaciones y posibles regresiones.
- Cambios de datos o permisos, si existieran, y cómo revertirlos.
- Próximo paso recomendado para integrar y generar el APK firmado en el entorno original.

Mi prioridad es que cada cambio haga más fácil entender qué se puede hacer, qué información se guarda y quién puede verla. Empezá ahora con la primera entrega visual y esperá mi elección.
