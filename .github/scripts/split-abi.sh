#!/usr/bin/env bash
# Gonzo 02/12 : APK par architecture pour la release Stable.
# Part de l'APK universel signé (exactement celui testé en Test puis Bêta), retire les
# bibliothèques natives des autres architectures, réaligne et re-signe avec la clé ModProd.
# Le code (dex), les ressources, le versionCode et le certificat restent identiques.
#
# Usage : split-abi.sh <apk universel> <dossier de sortie> <préfixe du nom>
# Secrets attendus dans l'environnement : ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASSWORD,
# ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD (facultatif).
set -euo pipefail
IN="$1"; OUT="$2"; PREFIX="$3"
ABIS="arm64-v8a armeabi-v7a x86_64"
mkdir -p "$OUT"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
KS=$(mktemp); trap 'rm -f "$KS"' EXIT
echo "$ANDROID_KEYSTORE_B64" | tr -d ' \r\n' | base64 -d > "$KS"
export KS_PASS="$ANDROID_KEYSTORE_PASSWORD"
export KEY_PASS="${ANDROID_KEY_PASSWORD:-$ANDROID_KEYSTORE_PASSWORD}"

# Pas de grep -m1 dans un tube : avec pipefail, apksigner reçoit SIGPIPE et la commande échoue.
cert() { "$BT/apksigner" verify --print-certs "$1" > "$OUT/.certs.txt"; grep 'certificate SHA-256 digest' "$OUT/.certs.txt" | head -n 1 | sed 's/.*digest: //'; }
# (on ne compare que l'empreinte : la ligne dit « V2 Signer » ou « V3.0 Signer » selon le schéma)
info() { "$BT/aapt" dump badging "$1" > "$OUT/.badging.txt"; head -n 1 "$OUT/.badging.txt"; }
fail() { echo "::error::$*"; exit 1; }
REF_CERT=$(cert "$IN")
REF_INFO=$(info "$IN")
echo "Référence : $REF_CERT"
ALL=$(unzip -Z1 "$IN" | sed -n 's#^lib/\([^/]*\)/.*#\1#p' | sort -u)
echo "Architectures de l'APK universel : $(echo $ALL)"

for ABI in $ABIS; do
  grep -qx "$ABI" <<< "$ALL" || { echo "::error::architecture $ABI absente de l'APK universel"; exit 1; }
  TMP="$OUT/.strip-$ABI.apk"; ALIGNED="$OUT/.align-$ABI.apk"; DEST="$OUT/$PREFIX-$ABI.apk"
  cp "$IN" "$TMP"
  for O in $ALL; do
    if [ "$O" != "$ABI" ]; then zip -q -d "$TMP" "lib/$O/*"; fi
  done
  # Ancienne signature v1 : apksigner la refait.
  zip -q -d "$TMP" 'META-INF/*.SF' 'META-INF/*.RSA' 'META-INF/*.EC' 'META-INF/*.DSA' 'META-INF/MANIFEST.MF' || true
  # Bibliothèques natives non compressées alignées sur 16 Ko (build-tools 35+), sinon 4 Ko.
  "$BT/zipalign" -f -P 16 4 "$TMP" "$ALIGNED" 2>/dev/null || "$BT/zipalign" -f -p 4 "$TMP" "$ALIGNED"
  "$BT/apksigner" sign --ks "$KS" --ks-pass env:KS_PASS --ks-key-alias "$ANDROID_KEY_ALIAS" \
    --key-pass env:KEY_PASS --out "$DEST" "$ALIGNED"
  rm -f "$TMP" "$ALIGNED" "$DEST.idsig"
  # Contrôles : même certificat, même paquet/versionCode, une seule architecture.
  GOT=$(cert "$DEST"); [ "$GOT" = "$REF_CERT" ] || fail "$ABI : certificat différent ($GOT)"
  GOT=$(info "$DEST"); [ "$GOT" = "$REF_INFO" ] || fail "$ABI : paquet/version différents ($GOT)"
  GOT=$(unzip -Z1 "$DEST" | sed -n 's#^lib/\([^/]*\)/.*#\1#p' | sort -u); [ "$GOT" = "$ABI" ] || fail "$ABI : bibliothèques présentes : $GOT"
  "$BT/zipalign" -c -p 4 "$DEST" > /dev/null || fail "$ABI : alignement incorrect"
  rm -f "$OUT/.certs.txt" "$OUT/.badging.txt"
  echo "OK $DEST ($(stat -c %s "$DEST") octets)"
done
