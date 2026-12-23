#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?Set ANDROID_JAR to platform 35 android.jar}"
variant="${ATHENE_VARIANT:-original}"
unsigned="${ATHENE_UNSIGNED:-0}"
case "$variant" in
  original)
    [[ "$unsigned" == 0 ]] || { echo "Unsigned output is only supported for Beta." >&2; exit 1; }
    : "${KEYSTORE:?Set KEYSTORE to your original signing keystore}"
    : "${KS_PASS_FILE:?Set KS_PASS_FILE to a private password file}"
    apk=android/ATHENE.apk
    ;;
  beta)
    [[ "$unsigned" == 0 || "$unsigned" == 1 ]] || { echo "Invalid ATHENE_UNSIGNED" >&2; exit 1; }
    apk=android/ATHENE-beta.apk
    if [[ "$unsigned" == 0 ]]; then
      : "${BETA_KEYSTORE:?Set BETA_KEYSTORE to your dedicated Beta signing keystore}"
      : "${BETA_KS_PASS_FILE:?Set BETA_KS_PASS_FILE to a private password file}"
    else
      apk=android/ATHENE-beta-unsigned.apk
    fi
    ;;
  *) echo "Invalid ATHENE_VARIANT (expected original or beta)." >&2; exit 1 ;;
esac
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
manifest=android/AndroidManifest.xml
if [[ "$variant" == beta ]]; then
  python3 android/beta_manifest.py "$manifest" "$tmp/AndroidManifest.xml"
  manifest="$tmp/AndroidManifest.xml"
fi
VITE_ATHENE_VARIANT="$variant" node_modules/.bin/vite build --mode android --config android/mobile.config.js
node android/assets.mjs
mkdir "$tmp/classes"
if [[ -n "${ECJ_JAR:-}" ]]; then
  java -jar "$ECJ_JAR" -1.8 -nowarn -cp "$ANDROID_JAR" -d "$tmp/classes" android/*.java
else
  javac --release 8 -cp "$ANDROID_JAR" -d "$tmp/classes" android/*.java
fi
d8 --min-api 26 --lib "$ANDROID_JAR" --output "$tmp" "$tmp"/classes/app/seamlessprojectmigration/qtmns4/personal/*.class
aapt2 compile --dir android/res -o "$tmp/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest "$manifest" -A android/dist -o "$tmp/base.apk" "$tmp/res.zip"
zip -jq "$tmp/base.apk" "$tmp/classes.dex"
zipalign -f 4 "$tmp/base.apk" "$tmp/aligned.apk"
if [[ "$variant" == beta ]]; then
  badging=$(aapt2 dump badging "$tmp/aligned.apk")
  grep -Fq "package: name='app.seamlessprojectmigration.qtmns4.personal.beta'" <<< "$badging"
  grep -Fq "application-label:'ATHENE Beta'" <<< "$badging"
  if [[ "$unsigned" == 1 ]]; then
    cp "$tmp/aligned.apk" "$apk"
    echo "$apk (unsigned: cannot install)"
    exit 0
  fi
  apksigner sign --ks "$BETA_KEYSTORE" --ks-key-alias athene-beta --ks-pass "file:$BETA_KS_PASS_FILE" --v4-signing-enabled false --out "$apk" "$tmp/aligned.apk"
else
  apksigner sign --ks "$KEYSTORE" --ks-pass "file:$KS_PASS_FILE" --v4-signing-enabled false --out "$apk" "$tmp/aligned.apk"
fi
apksigner verify --verbose "$apk"
