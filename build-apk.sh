#!/usr/bin/env bash
# يبني APK تجريبيًا (debug) بأدوات Android الرسمية دون Gradle.
# Ubuntu: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 openjdk-17-jdk-headless zip
# اختياري: SERVER_URL=https://your-server.example ./build-apk.sh   لربط التطبيق بالخادم (كل الأجهزة ترى البيانات نفسها)
#          OWNER_CODE=رمز-المالك ./build-apk.sh                  رمز دخول المالك في وضع الجهاز (يُولَّد عشوائيًا إن لم تحدده)
set -euo pipefail
cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
OWNER=${OWNER_CODE:-}
if [ -z "${SERVER_URL:-}" ] && [ -z "$OWNER" ]; then OWNER=$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \n'); echo "رمز المالك لهذه النسخة (احتفظ به): $OWNER"; fi
[[ "$OWNER" =~ ^[A-Za-z0-9_-]+$ ]] || { echo "OWNER_CODE: أحرف وأرقام فقط"; exit 1; }
OUT=$(mktemp -d); trap 'rm -rf "$OUT"' EXIT
mkdir -p "$OUT/assets" "$OUT/classes" "$OUT/gen" .build-outputs APK_DOWNLOAD

cp catalog.js core.js public/style.css public/app.js android/boot.js "$OUT/assets/"
cp -r public/brand "$OUT/assets/"
URL=${SERVER_URL:-file:///android_asset/index.html}
if [ -n "${SERVER_URL:-}" ]; then
  # وضع الخادم: الصفحة تُحمَّل من الخادم نفسه
  printf 'package com.ateeq.store;\nfinal class BuildConfig { static final String START_URL = "%s"; }\n' "$URL" > "$OUT/gen/BuildConfig.java"
else
  sed -e '/rel="manifest"/d' -e '/rel="icon"/d' \
      -e "s#<script src=\"boot.js\"></script>#<script>window.OWNER_CODE='$OWNER';</script>\n<script src=\"catalog.js\"></script>\n<script src=\"core.js\"></script>\n<script src=\"boot.js\"></script>#" \
      public/index.html > "$OUT/assets/index.html"
  printf 'package com.ateeq.store;\nfinal class BuildConfig { static final String START_URL = "%s"; }\n' "$URL" > "$OUT/gen/BuildConfig.java"
fi

javac -nowarn --release 8 -encoding UTF-8 -classpath "$JAR" -d "$OUT/classes" android/src/com/ateeq/store/*.java "$OUT/gen/BuildConfig.java"
dalvik-exchange --dex --min-sdk-version=26 --output="$OUT/classes.dex" "$OUT/classes"
aapt package -f -M android/AndroidManifest.xml -S android/res -A "$OUT/assets" -I "$JAR" -F "$OUT/unsigned.apk"
(cd "$OUT" && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

[ -f android/debug.keystore ] || keytool -genkeypair -keystore android/debug.keystore -storepass android -keypass android \
  -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
apksigner sign --ks android/debug.keystore --ks-pass pass:android --out .build-outputs/app-debug.apk "$OUT/aligned.apk"
rm -f .build-outputs/app-debug.apk.idsig
apksigner verify .build-outputs/app-debug.apk
cp .build-outputs/app-debug.apk APK_DOWNLOAD/app-debug.apk
ls -l .build-outputs/app-debug.apk APK_DOWNLOAD/app-debug.apk
