# ATHENE para Android

Esta versión empaqueta la interfaz React de `src` en un WebView local. Usa los grabados de `expo/assets` y fuentes locales. No requiere permiso de Internet. Los enlaces externos se abren en el navegador. Los datos de prueba quedan en localStorage y se pueden exportar desde Perfil. No usar para información médica real.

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

## Prueba de interfaz

Con Python, Playwright y Chromium instalados, ejecutar `python android/test_mobile.py` desde la raíz. La prueba carga los archivos del APK en Chromium, recorre el cuestionario y las secciones principales, y reduce la altura al editar el perfil para simular el teclado. La instalación, el teclado real y la exportación de Android requieren una prueba en dispositivo.

## Interacciones desde 1.4

En Perfil → Apariencia se pueden desactivar el movimiento y la respuesta táctil de forma independiente. Se guardan como preferencias locales separadas de los registros de salud. El movimiento respeta también `prefers-reduced-motion` y la desactivación de animaciones de Android. La respuesta táctil usa `performHapticFeedback` sin omitir las preferencias del sistema.

En Android 13 y versiones posteriores se desactiva la captura de la actividad para la vista de aplicaciones recientes. Las capturas intencionales siguen disponibles. Esta medida no cifra los registros.

La prueba móvil simula el puente de Android y un error al escribir en el almacenamiento. Para validar en un teléfono, alternar las preferencias de la app y del sistema, volver desde segundo plano y comprobar las transiciones, la vibración y la miniatura de la app en Recientes.
