#!/bin/bash
# انتشار نسخهٔ دوم برنامه روی inarobeg.ir/hefzkon (مخزن mhsb/inarobegir، پوشهٔ hefzkon)
# استفاده: tools/deploy-hefzkon.sh /مسیر/کلون/inarobegir
set -e
SRC="$(cd "$(dirname "$0")/.." && pwd)"; DST="${1:-$HOME/inarobegir}/hefzkon"
mkdir -p "$DST"
rm -rf "$DST"; mkdir -p "$DST"
for f in .htaccess index.html sw.js manifest.json icon-192.png icon-512.png fonts audio images; do [ -e "$SRC/$f" ] && cp -r "$SRC/$f" "$DST/"; done
echo "copied to $DST"
