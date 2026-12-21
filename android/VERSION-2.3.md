# ATHENE 2.3.3 para Android

Versión de prueba 20. Usá datos ficticios. La interfaz se inspira en iOS y conserva las ilustraciones de ATHENE. El paquete y el formato de datos siguen siendo los de 2.2.0.

## Cómo actualizar

1. En Perfil, elegí «Crear copia cifrada». Guardá el archivo fuera de la aplicación y conservá la contraseña por separado.
2. Abrí el APK y elegí «Actualizar». Si Android pide desinstalar, cancelá. Desinstalar o borrar los datos puede hacer que pierdas los registros.
3. Verificá que se vean los registros anteriores y revisá los permisos de avisos.

## Cambios desde la 2.3.0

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

Para comparar versiones, ejecutá desde la raíz `ATHENE_PREVIOUS_APK=/ruta/ATHENE-2.3.2.apk python android/test_mobile.py` después de compilar. El recorrido usa los recursos del APK en Chromium con un puente simulado. En Android físico quedan por validar la actualización, el acceso a la clave local, TalkBack, el teclado, los gestos, las alarmas con la pantalla bloqueada y Google Calendar.
