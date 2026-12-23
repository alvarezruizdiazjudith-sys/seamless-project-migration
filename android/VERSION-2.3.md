# ATHENE 2.3.10 — candidata de actualización Android

Código propuesto (versionCode 27). Aún no hay APK nueva firmada ni se han ejecutado las pruebas completas. Se mantienen el paquete Android, los formatos de datos y el flujo de firma original; la APK de la versión anterior que está en el repositorio no se modifica.

- Hoy: registro del día, agenda protagonista (próximo turno, alta directa y acceso a la agenda completa), ciclo o diario, semana y bienestar emocional.
- Hoy, Calendario y Diario permanecen en la barra. VPH y Endometriosis aparecen solamente si se eligieron como objetivos del cuestionario; Perfil → Mis seguimientos permite activarlos u ocultarlos sin borrar registros. La portada discreta mantiene un acceso neutral a Salud.
- Se conservan las ilustraciones, los degradados y los temas claro y oscuro.
- La actualización debe compilarse en el entorno Android original y firmarse con la misma clave de la APK instalada. Nunca subir el almacén de claves ni contraseñas al repositorio. Seguir [README de Android](README.md), verificar la firma y actualizar sin desinstalar. Probar primero con datos ficticios y copia cifrada.

---

## Documentación previa (2.3.9)

Versión de prueba 26. Usá datos ficticios. La interfaz se inspira en iOS y conserva las ilustraciones de ATHENE. El paquete y el formato de datos siguen siendo los de 2.2.0.

## Cómo actualizar

1. En Perfil, elegí «Crear copia cifrada». Guardá el archivo fuera de la aplicación y conservá la contraseña por separado.
2. Abrí el APK y elegí «Actualizar». Si Android pide desinstalar, cancelá. Desinstalar o borrar los datos puede hacer que pierdas los registros.
3. Verificá que se vean los registros anteriores y revisá los permisos de avisos.

## Novedades de la 2.3.9

- Calendario conserva Circular y Lista. Se retiró Grilla. Las dos vistas permiten editar fechas pasadas y el día de hoy.
- HPV y Endometriosis tienen pestañas propias entre Calendario y Diario. La barra sigue disponible dentro de ambos módulos y los accesos de Salud se conservan.
- Con Portada discreta activada, Hoy mantiene la barra de cuatro opciones para no mostrar nombres sensibles. Podés entrar desde Salud.

## Novedades de la 2.3.8

- Tocá la barrita superior o arrastrala hacia abajo para cerrar los formularios de controles, el editor del día, el resumen de consulta y la vista previa de Google Calendar.
- El gesto solo empieza en la barrita. Si soltás antes de recorrer 56 píxeles CSS, el panel vuelve a su posición. Para guardar cambios usá el botón de guardado antes de cerrar.
- Sigue disponible Atrás en Android. El botón «Cerrar panel» admite teclado y respeta la preferencia de movimiento reducido.

## Novedades de la 2.3.7

- En HPV, Estudios solo ofrece test de HPV, PAP, colposcopía y biopsia cervical. Permite registrar resultados y el próximo paso que indique el equipo de salud.
- Vacunas permite registrar la marca según el carnet y la dosis única, primera, segunda, tercera o desconocida. Agendar una dosis no la marca como aplicada. Las marcas permiten documentar antecedentes y no indican disponibilidad en Argentina.
- Consultas distingue evaluación inicial, revisión de resultados, control de lesiones, seguimiento después del tratamiento y orientación sobre vacunación. Son motivos de consulta y no indicaciones automáticas.
- Los registros previos se conservan. Los de otras categorías se consultan desde Salud → Mi agenda. No se infieren datos faltantes.
- Referencias de contenido, pendientes de revisión clínica profesional: [esquemas del Ministerio de Salud argentino](https://www.argentina.gob.ar/salud/vacunas/vph), [vacunas según el NCI](https://www.cancer.gov/espanol/cancer/causas-prevencion/riesgo/germenes-infecciosos/hoja-informativa-vacuna-vph) y [estudios y seguimiento según el NCI](https://www.cancer.gov/espanol/tipos/cuello-uterino/deteccion/resultados-anormales-pruebas-vph-pap).

## Novedades de la 2.3.6

- En la bienvenida, «Comenzar encuesta» recorre las 13 preguntas originales. Si elegís «No menstrúo actualmente», se omite la duración del ciclo. Podés volver atrás, omitir respuestas y revisar el resumen antes de guardarlas.
- Si actualizás, entrá en Perfil → Encuesta inicial. Se muestran tus respuestas actuales. «Conservar» mantiene el valor anterior de esa pregunta y «Guardar cambios» confirma el conjunto. También podés editar cada respuesta por separado en «Mis respuestas personales».
- La última pregunta recupera tus preferencias sobre recordatorios. Responderla no solicita permisos ni modifica los avisos activos. En Android, podés configurar los avisos diarios y de controles en Perfil → Avisos discretos. No hay avisos de inicio estimado del ciclo.
- Se mantienen el acceso sin encuesta, la opción sin seguimiento menstrual y la restauración de copias desde la bienvenida.

## Novedades de la 2.3.5

- Bienestar emocional tiene accesos desde Hoy, Diario, Salud, HPV y Endometriosis. La portada discreta oculta el acceso de Hoy.
- La guía para pedir una primera consulta cambia según la pantalla desde la que se abre. No analiza registros, interpreta resultados ni envía mensajes. El ejemplo se puede leer sin conexión.
- Las fichas provienen de MundoPsicologos. ATHENE no acredita especialidades, matrículas ni modalidades. Consultá la experiencia del profesional y verificá su matrícula antes de pedir turno.
- El texto de HPV es informativo. Se agregó a las lecturas una [guía del Instituto Nacional del Cáncer de Estados Unidos](https://www.cancer.gov/espanol/tipos/cuello-uterino/deteccion/resultados-anormales-pruebas-vph-pap) sobre los resultados del test y el PAP. El contenido no cuenta con validación clínica independiente.

## Novedades de la 2.3.4

- La barra de pestañas ocupa el borde inferior. Salud y Calendario tienen un degradé lavanda y las flores de Hoy y Diario llevan un fondo rosado.
- En Diario, tocá la fecha para desplegar el selector, retroceder, avanzar o volver a hoy. Tocá una cara para registrar el ánimo. Podés tocar o deslizar sobre los cinco niveles de energía. La cruz quita solo la selección correspondiente.
- En Salud, tocá los tres puntos de cada control para editarlo o borrarlo. Se sigue pidiendo confirmación antes de eliminar. Los turnos próximos mantienen el acceso a Google Calendar con revisión previa.
- Se corrigió la duplicación del crisantemo sobre el fondo oscuro. Se conservan las opciones de movimiento y respuesta háptica.

## Cambios anteriores de la serie 2.3

- En la 2.3.3 se alinearon la agenda y las acciones de los turnos. Para eliminar un registro, tocá «Borrar» y confirmá en el diálogo. Si cancelás, el control sigue en la agenda.
- Se redujeron los títulos de grupo de Perfil, se unificaron las esquinas de las tarjetas y se ajustó el fondo de la barra flotante. Se reparó la silueta de la magnolia en modo oscuro.
- Se mantienen las fichas del directorio de la 2.3.1 y la búsqueda por nombre y localidad de la 2.3.2. Podés escribir las palabras en cualquier orden y omitir las tildes.

## Funciones de la serie 2.3

- HPV y Endometriosis tienen una cabecera propia. Para volver, tocá «Salud» o deslizá desde el borde izquierdo sobre el contenido. Android puede capturar ese gesto.
- En HPV, «Estudios» agrupa las pruebas, «Vacunas» reúne las dosis y «Consultas» incluye preguntas y otros controles. Las vacunas generales de la agenda siguen sin asociarse automáticamente a HPV. Para asociar una, editá el seguimiento del registro.
- El rótulo «Test de HPV» conserva el valor interno histórico «Test de VPH». No se modifica el texto libre de la usuaria. No hay cambios de permisos, predicciones, cifrado ni estructura de las copias.
- Los formularios de controles aparecen en una hoja. Revisá las fechas y los resultados con tu profesional. Los avisos dependen de los permisos del sistema y pueden demorarse.
- La navegación principal vuelve al salir de los detalles. La aplicación conserva la opción de reducir movimiento.

## Pruebas

Para comparar versiones, ejecutá desde la raíz `ATHENE_PREVIOUS_APK=/ruta/ATHENE-2.3.8.apk python android/test_mobile.py` después de compilar. El recorrido usa los recursos del APK en Chromium con un puente simulado. En Android físico quedan por validar la actualización, el acceso a la clave local, TalkBack, el teclado, los gestos, las alarmas con la pantalla bloqueada y Google Calendar.

