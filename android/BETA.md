# ATHENE Beta (instalación en paralelo)

La variante Beta es la misma app React y Java, con identidad de Android diferente.
El manifiesto de ATHENE original permanece intacto. La Beta usa el paquete
`app.seamlessprojectmigration.qtmns4.personal.beta`, la etiqueta «ATHENE Beta» y
la versión original con sufijo `-beta`. Su almacenamiento, permisos y Android
Keystore se aíslan de la instalación original por el sistema operativo. Empieza
sin registros; no importa automáticamente información clínica.

**No desinstalar ATHENE original.** Usar únicamente datos ficticios en Beta.
No crear firmas distintas para cada actualización Beta: conservar la misma
clave Beta y aumentar versionCode para futuras versiones. La clave Beta nunca
permite actualizar ATHENE original; esa actualización aún requiere su firma original.

## Compilación automática en GitHub

La rama `diseno/athene-beta` crea un APK sin firmar tras verificar TypeScript, las
pruebas unitarias, el manifiesto y la integridad del archivo. Las pruebas de los
recursos web empaquetados se ejecutan en paralelo a la firma (job browser-tests).
La APK de desarrollo puede estar disponible aunque estas pruebas estén pendientes
o fallen: revisar el resultado antes de usarla, y probar solo con datos ficticios.
Las pruebas del puente son simuladas; todavía se necesitan pruebas reales en Android.
La firma se hace en otro job, que no ejecuta el código de la app. El APK instalable
solo se genera si están presentes los dos secretos privados de Beta; sin ellos
el artefacto «ATHENE-beta-no-instalar» no se puede instalar.

Configurar una vez los secretos de repositorio desde una máquina propia. GitHub
CLI cifra los secretos antes de enviarlos. No pegar la clave, contraseña o
base64 en chats ni commits ni archivos públicos.

- `ATHENE_BETA_KEYSTORE_B64`: archivo PKCS12 de una sola clave con alias `athene-beta`, convertido a base64.
- `ATHENE_BETA_KEYSTORE_PASSWORD`: contraseña de ese archivo y clave.

En Windows: instalar JDK (que incluya `keytool`) y [GitHub CLI](https://cli.github.com/).
En PowerShell, iniciar sesión con `gh auth login`, descargar
`android/setup-beta-signing.ps1` de esta rama, abrir su contenido para revisarlo
y ejecutarlo localmente. El script pide una contraseña, crea la clave en la
carpeta privada local del usuario y configura los secretos sin mostrar sus valores.
Conservar copia privada del archivo y la contraseña por separado. Se niega a
reemplazar una clave previa.

También se pueden crear los secretos manualmente desde
Settings → Secrets and variables → Actions → New repository secret. La clave
debe generarse fuera de GitHub, con alias `athene-beta`. El flujo no necesita
una clave original ni acceso a secretos de producción.

Después de configurar los secretos, volver a ejecutar el flujo completo en
Actions (o hacer el siguiente push a la rama Beta). Descargar exclusivamente
el artefacto **ATHENE-beta-instalable**, que contiene `ATHENE-beta.apk` y su
hash SHA-256. No se crea un release ni un commit con la APK. Como el repositorio
es público, los artefactos de Actions pueden estar accesibles a otros usuarios;
nunca incluir registros reales en las pruebas o los artefactos.

## Compilar localmente

Instalar las mismas dependencias Android indicadas en [README.md](README.md).
Usar un almacén PKCS12 dedicado a la Beta, creado fuera del repositorio y con
alias `athene-beta`. En Linux, con las herramientas Android configuradas y la
contraseña en un archivo privado, ejecutar:

```bash
export BETA_KEYSTORE=/ruta/privada/athene-beta.p12
export BETA_KS_PASS_FILE=/ruta/privada/contrasena.pass
ATHENE_VARIANT=beta bash android/build.sh
```

Resultado: `android/ATHENE-beta.apk`. Para obtener solo un APK alineado sin firma
para pruebas web, `ATHENE_VARIANT=beta ATHENE_UNSIGNED=1 bash android/build.sh`.
El comando original `bash android/build.sh` mantiene su comportamiento y firma originales.

## Comprobar antes de distribuir

1. Verificar con `aapt2 dump badging` el paquete Beta y etiqueta.
2. Verificar con `apksigner verify --verbose --print-certs` la firma y conservar
   el SHA-256 del certificado de la Beta para futuras versiones.
3. En equipo de prueba, comprobar que ATHENE original y Beta coexisten y que
   Beta inicia vacía. Confirmar que los datos de prueba, bloqueo, copias, permisos y
   avisos de uno no aparecen en el otro. Probar la actualización de Beta con la
   misma clave y código de versión mayor, sin desinstalar ninguna aplicación.
4. Mantener los datos ficticios hasta completar las verificaciones de seguridad
   y evaluación clínica.
