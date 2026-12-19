# ATHENE 1.2 · Auditoría móvil

Revisión de la interfaz web empaquetada en Android. La prioridad alta corresponde a obstáculos para completar tareas o riesgos de pérdida de datos. La media agrupa mejoras de claridad, comodidad y orientación.

| Prioridad | Área | Hallazgo | Cambio |
|---|---|---|---|
| Alta | Cuestionario | La flor de 64 px dejaba vacía casi toda la pantalla del nombre. | La magnolia se centra y ocupa hasta el 38 % del alto. En pantallas bajas se reduce y con el teclado puede ocultarse. |
| Alta | Lectura | Algunas palabras largas se partían en celulares pequeños. | Las ilustraciones de las opciones ocupan hasta el 34 % del ancho y se colocan arriba si no queda sitio para palabras completas. |
| Alta | Navegación | El botón del sistema podía sacar a la usuaria del cuestionario. | Atrás recorre preguntas o cierra el editor. Los diálogos de confirmación de Salud y Perfil se pueden cancelar. Falta comprobar el gesto físico. |
| Alta | Datos | Los fallos de escritura podían pasar inadvertidos. | Un mensaje advierte si los cambios quedan solo en memoria. Se protege el contenido ilegible o de otra versión y se puede exportar la sesión desde Perfil. |
| Alta | Borrado | Una pulsación podía eliminar una fecha del historial o una cita. | Se solicita confirmación antes de eliminar desde el historial de Ciclo, la agenda y el borrado total de Perfil. |
| Alta | Salud | Algunos temas se enlazaban consigo mismos o anunciaban funciones sin implementar. | Los enlaces llevan a controles, lecturas, registros o antecedentes disponibles. Se aclara que la agenda no envía notificaciones. |
| Media | Inicio | Al terminar el resumen podía quedar oculto el saludo. | Inicio vuelve al principio. La camelia comparte la cabecera con el saludo y la agenda se adelanta cuando corresponde al perfil. |
| Media | Ciclo | El formulario de inicio se repetía y permitía intentar fechas duplicadas. | Hay un solo formulario, validación de fechas y una distinción entre estimaciones anteriores y registros reales. |
| Media | Diario | Solo se podía editar el día actual y las escalas se apretaban. | Se puede elegir una fecha pasada, volver a hoy y deshacer ánimo o energía. Las escalas se distribuyen en varias líneas. |
| Media | Agenda | Las citas anteriores dejaban de verse. | El historial se despliega en Controles e incluye año y notas. |
| Media | Perfil | Una corrección puntual exigía recorrer todo el cuestionario. | Cada lápiz permite cambiar o limpiar una respuesta y cancelar sin guardar. Editar mantiene la revisión completa. |
| Media | Accesibilidad | Faltaba una región principal en las preguntas y había controles pequeños. | Se identifica el contenido principal, se amplían los botones de tema y se refuerzan las señales de selección y foco. |
| Media | Apariencia | Las barras del sistema conservaban el fondo claro en Noir. | Android recibe los cambios de tema para ajustar fondo e iconos. Queda pendiente la prueba visual en Android. |

## Verificación

- Se probaron las 13 preguntas, la navegación y la edición en Chromium con recursos del APK. Las dimensiones en píxeles CSS fueron 320 × 568, 360 × 640, 390 × 750, 430 × 825, 740 × 350 y 800 × 800.
- La revisión con axe-core cubrió nueve vistas en Bloom y Noir. Incluyó reglas automáticas de WCAG 2.0 y 2.1 y buenas prácticas. No equivale a una certificación de accesibilidad.
- Las pruebas del proyecto cubrieron rutas, cálculo del ciclo, persistencia, edición del diario y confirmación de borrado. También se verificaron TypeScript, la compilación web y la firma del APK.

## Pendientes y límites

- En un Android físico, instalar sobre 1.1 con datos ficticios, comprobar que se conservan, abrir el teclado, girar la pantalla y probar el gesto Atrás. Revisar TalkBack, tamaño de letra ampliado, contraste de las barras del sistema y exportación con el selector de archivos.
- Antes de usar información clínica real, definir almacenamiento cifrado, recuperación y protección de copias. Esta versión guarda datos locales sin cifrado propio y exporta JSON sin cifrar.
- Las estimaciones del ciclo no sirven como anticonceptivo ni diagnóstico. Esta revisión evalúa la experiencia de uso y el software, sin validación clínica.
