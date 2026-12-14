#!/usr/bin/env bash
# يجهّز ملفات الويب داخل ios/Web لمشروع الآيفون (وضع الجهاز). شغّله ثم افتح مشروع Xcode.
# اختياري: OWNER_CODE=رمز-المالك ./build-ios-assets.sh
set -euo pipefail
cd "$(dirname "$0")"
OWNER=${OWNER_CODE:-demo}
[[ "$OWNER" =~ ^[A-Za-z0-9_-]+$ ]] || { echo "OWNER_CODE: أحرف وأرقام فقط"; exit 1; }
rm -rf ios/Web; mkdir -p ios/Web
cp catalog.js core.js public/style.css public/app.js android/boot.js ios/Web/
cp -r public/brand ios/Web/
sed -e '/rel="manifest"/d' -e '/rel="icon"/d' \
    -e "s#<script src=\"boot.js\"></script>#<script>window.OWNER_CODE='$OWNER';</script>\n<script src=\"catalog.js\"></script>\n<script src=\"core.js\"></script>\n<script src=\"boot.js\"></script>#" \
    public/index.html > ios/Web/index.html
echo "تم: ios/Web"
