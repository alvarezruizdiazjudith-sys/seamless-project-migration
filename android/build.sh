#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?Set ANDROID_JAR to platform 35 android.jar}"
: "${KEYSTORE:?Set KEYSTORE to your signing keystore}"
: "${KS_PASS_FILE:?Set KS_PASS_FILE to a private password file}"
node_modules/.bin/vite build --mode android --config android/mobile.config.js
node android/assets.mjs
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/classes"
if [[ -n "${ECJ_JAR:-}" ]]; then
  java -jar "$ECJ_JAR" -1.8 -nowarn -cp "$ANDROID_JAR" -d "$tmp/classes" android/Main.java
else
  javac --release 8 -cp "$ANDROID_JAR" -d "$tmp/classes" android/Main.java
fi
d8 --min-api 26 --lib "$ANDROID_JAR" --output "$tmp" "$tmp"/classes/app/seamlessprojectmigration/qtmns4/personal/*.class
aapt2 compile --dir android/res -o "$tmp/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A android/dist -o "$tmp/base.apk" "$tmp/res.zip"
zip -jq "$tmp/base.apk" "$tmp/classes.dex"
zipalign -f 4 "$tmp/base.apk" "$tmp/aligned.apk"
apk=android/ATHENE.apk
apksigner sign --ks "$KEYSTORE" --ks-pass "file:$KS_PASS_FILE" --v4-signing-enabled false --out "$apk" "$tmp/aligned.apk"
apksigner verify --verbose "$apk"
