#!/bin/sh
# ui-styles.ts を rails-toolbox/web-ui/ にコピーし忘れたまま push するのを止める（pre-push から呼ぶ）。
# rails-toolbox が手元に無い環境（CI など）では何もしない。
TOOLBOX="${WEB_UI_DIR:-$HOME/Projects/rails-toolbox/web-ui}"
[ -f "$TOOLBOX/ui-styles.ts" ] || exit 0
if ! diff -q src/lib/ui-styles.ts "$TOOLBOX/ui-styles.ts" >/dev/null; then
  echo "src/lib/ui-styles.ts が $TOOLBOX/ui-styles.ts と違う。コピーして rails-toolbox にコミット・push してから、もう一度 push する"
  exit 1
fi
