# ATHENE 2.1.0 · VPH y endometriosis

Versión de prueba para Android 8 o posterior con WebView actualizado. El APK se distribuye en la rama privada [descargas](https://github.com/alvarezruizdiazjudith-sys/seamless-project-migration/tree/descargas). Los archivos de código fuente de GitHub no son instaladores.

## Cómo actualizar desde 2.0

1. Abrí Perfil → Crear copia cifrada. Guardá el archivo y su contraseña por separado. Podés comprobarlo en Restaurar una copia → Verificar copia, sin confirmar la restauración.
2. Abrí ATHENE-2.1.0.apk y elegí Actualizar. Si Android no permite actualizar, conservá la app anterior y su almacenamiento. No la desinstales.
3. Revisá tu perfil, las fechas del calendario, el diario y la agenda. Creá otra copia al guardar información nueva. Los campos opcionales de esta versión requieren 2.1 o posterior para restaurar.

## Dos seguimientos propios

Ambos accesos aparecen en Hoy y Salud, aunque no hayas completado las preguntas del perfil. Las respuestas anteriores pueden cambiar el orden. Con Portada discreta activada se accede desde Salud. Abrir una sección no agrega diagnósticos al perfil.

**VPH (HPV).** La línea de tiempo reúne test de VPH, PAP y colposcopías que ya anotaste. Podés agregar estudios, vacunas, preguntas y consultas, filtrar resultados pendientes y guardar el texto del informe y el próximo paso indicado. Para agendar un aviso, registrá el turno con fecha y estado Agendado y activá los avisos en Perfil. En la agenda general podés cambiar el seguimiento de un registro, incluso dejarlo solo en la agenda. Los dos lugares muestran el mismo registro. Borrarlo lo elimina en ambos.

**Endometriosis.** Podés elegir hoy o una fecha anterior y registrar dolor de 0 a 10, síntomas, impacto y qué te ayudó. El registro se integra con el diario y no requiere menstruar. Los períodos de 30, 90 y 365 días incluyen hoy. El resumen de dolor cuenta los días con puntuación superior a cero sobre los que tienen puntuación. El impacto cuenta los días en que cambiaste o interrumpiste actividades sobre los que tienen respuesta. Los días sin datos se excluyen. El registro no determina la causa del dolor.

**Preparar mi consulta.** En cada sección podés elegir fechas y categorías para mostrar en pantalla. Los resultados, los próximos pasos y las medidas de alivio requieren una selección explícita. Las notas privadas se excluyen. Revisá el texto de preguntas y síntomas antes de mostrarlo. No se envía a terceros.

Las guías de la OMS sobre [VPH](https://www.who.int/es/news-room/fact-sheets/detail/human-papilloma-virus-and-cancer), [cuello uterino](https://www.who.int/es/news-room/fact-sheets/detail/cervical-cancer) y [endometriosis](https://www.who.int/es/news-room/fact-sheets/detail/endometriosis) se abren en el navegador y requieren conexión. La app no interpreta estudios, indica tratamientos ni sustituye la consulta profesional.

## Verificación y límites

- Mismo paquete y certificado que 2.0.0, con código de versión 10.
- Pruebas de componentes y lógica, revisión de firma y recursos del APK en Chromium con puente Android simulado. La prueba de continuidad carga los recursos de 2.0, registra datos ficticios, cambia a los de 2.1 conservando el almacenamiento y verifica una copia cifrada en otra sesión.
- Para repetir la prueba desde la raíz del repositorio, después de compilar y con Playwright y Chromium disponibles, ejecutá `ATHENE_PREVIOUS_APK=/ruta/ATHENE-2.0.0.apk python android/test_mobile.py`.
- Falta probar la actualización real, el teclado, TalkBack, Keystore y las notificaciones en un equipo físico. No hay validación clínica de esta versión. Usá datos ficticios durante las pruebas.
