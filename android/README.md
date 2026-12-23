# ATHENE para Android

Esta versión empaqueta la interfaz React de `src` en un WebView local. Usa los grabados de `expo/assets` y fuentes locales. No requiere permiso de Internet. Los enlaces externos se abren en el navegador. Los registros se guardan cifrados en el almacenamiento local de WebView. La app web no tiene cifrado propio. Ver [instrucciones y límites de la versión](VERSION-2.3.md). No usar para información médica real.

## Compilación en Linux

Se necesitan Node 22.12+ o 24, JDK 21, zip, Android SDK Platform 35 y Build Tools 35. Ejecutar desde la raíz del repositorio.

```bash
npm install --legacy-peer-deps
npm install --prefix android
export PATH="$ANDROID_HOME/build-tools/35.0.0:$PATH"
export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
export KEYSTORE=/ruta/privada/athene.jks
export KS_PASS_FILE=/ruta/privada/password.txt
bash android/build.sh
```

El resultado es `android/ATHENE.apk`. El archivo de contraseña contiene una sola línea. Usar un almacén de una clave con la misma contraseña para la clave y el almacén. Mantener ambos archivos fuera del repositorio. Las actualizaciones requieren la misma clave, el mismo paquete y un nuevo versionCode en el manifiesto.


## Pruebas y arquitectura

Ejecutar desde la raíz con Chromium y Playwright para Python. La prueba abre los recursos contenidos en el APK y simula el puente Java únicamente para verificar las interacciones. Usar ATHENE_SCREENSHOTS si se requieren capturas de prueba.

```bash
npx tsc --noEmit
npx vitest run
npx eslint src
python android/test_mobile.py
```

La aplicación se construye desde src. Expo aporta ilustraciones y no es el ejecutable de Android. El puente en Main.java permite bloqueo, cifrado con Android Keystore, selección de copias y recordatorios. Reminder.java usa alarmas inexactas y vuelve a programar tras el arranque. Solo guarda fechas y horario en la configuración cifrada. El texto del aviso no incluye detalles clínicos. Los ajustes deben probarse en equipos con y sin biometría y con los permisos de notificación concedidos, denegados y revocados.

La clave local de almacenamiento conserva el nombre original. La versión del contenido cambia a 2. Se valida el esquema antes de migrar y se verifica la apertura del texto cifrado antes de reemplazar el valor. Ante datos ilegibles se bloquean altas y ediciones. Una restauración desde esta pantalla conserva el original en un registro separado. Se mantiene un único documento para los registros, sujeto a la cuota de WebView. Evaluar persistencia por evento y ensayar migraciones interrumpidas antes de incorporar archivos grandes.

Para una actualización real, instalar la versión anterior con datos sintéticos en un equipo de prueba. Guardar una copia, actualizar sin desinstalar, verificar cada fecha y campo, configurar bloqueo, poner en segundo plano, revisar Recientes y restaurar la copia en otro dispositivo de prueba. Ejecutar también en modo avión, cruzando medianoche, con texto ampliado y TalkBack. No distribuir en Play hasta completar los controles de seguridad, accesibilidad, requisitos técnicos de tienda y evaluación clínica y legal.

## Turnos y avisos desde 2.1.4

La hora es local al dispositivo. Los avisos personalizados reemplazan el horario general para ese control. Se puede elegir el día anterior a las 9, o, si hay hora, 24 horas, 1 hora, 30 o 15 minutos antes. Android puede demorar la entrega. Al restaurar una copia, los avisos quedan desactivados. Un turno cambiado o suspendido debe reemplazar o cancelar su aviso. Comprobar también la eliminación, el reinicio y la revocación del permiso.

La acción explícita de la usuaria prepara un borrador en Google Calendar mediante ACTION_INSERT o intenta abrir el formulario web. El evento se llama «Turno personal». Un turno con hora dura inicialmente 30 minutos. Sin hora se usa el día completo, con fin exclusivo. No se solicitan permisos para leer o modificar calendarios ni se guardan credenciales de Google. Probar en Android con y sin la app de Google, verificar fecha, hora, visibilidad y cuenta antes de confirmar. Cancelar el borrador debe conservar el turno local. Los cambios en ATHENE no actualizan copias ya guardadas en Google.

Para pasar el desarrollo entre herramientas, consultá [la guía de continuidad](../CONTINUIDAD.md).

## Variante de desarrollo

Consultar [ATHENE Beta](BETA.md) para una APK independiente que se instala en paralelo con ATHENE original y usa su propia firma.
