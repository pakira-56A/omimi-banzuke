#!/bin/sh
# アプリで直した web-ui の資材を、rails-toolbox/web-ui/ にコピーし忘れたまま push するのを止める（pre-push から呼ぶ）。
# rails-toolbox が手元に無い環境（CI など）では何もしない。アプリ側に無いファイルは飛ばす。
# 使い方: scripts/check-web-ui-sync.sh [toolbox の web-ui フォルダ]（省くと環境変数 WEB_UI_DIR、それも無ければ下の既定）
TOOLBOX="${1:-${WEB_UI_DIR:-$HOME/Projects/rails-toolbox/web-ui}}"

# 見比べる組み合わせ（アプリ側のパス:toolbox 側のパス）。アプリの置き場が違うなら、ここだけ直す
PAIRS="
src/lib/ui-styles.ts:ui-styles.ts
eslint-char-counter.mjs:eslint-char-counter.mjs
src/components/ui/dialog.tsx:components-ui/dialog.tsx
src/components/ui/dialog.test.ts:components-ui/dialog.test.ts
src/components/common/app-toaster.tsx:components/app-toaster.tsx
src/components/common/char-counter.tsx:components/char-counter.tsx
src/components/common/char-counter.test.ts:components/char-counter.test.ts
src/components/common/confirm-dialog.tsx:components/confirm-dialog.tsx
src/components/common/choice-option.tsx:components/choice-option.tsx
src/components/common/hover-icon-swap.tsx:components/hover-icon-swap.tsx
src/components/common/icon-tooltip.tsx:components/icon-tooltip.tsx
src/components/common/modal-parts.tsx:components/modal-parts.tsx
src/components/common/multi-toggle-group.tsx:components/multi-toggle-group.tsx
src/components/common/notice-toast.tsx:components/notice-toast.tsx
src/components/common/status-message.tsx:components/status-message.tsx
src/components/common/user-avatar.tsx:components/user-avatar.tsx
src/app/globals.css:theme/globals.css
src/components/ui/button.tsx:components-ui/button.tsx
src/components/ui/card.tsx:components-ui/card.tsx
src/components/ui/input.tsx:components-ui/input.tsx
src/components/ui/tabs.tsx:components-ui/tabs.tsx
src/components/ui/textarea.tsx:components-ui/textarea.tsx
src/components/ui/toggle.tsx:components-ui/toggle.tsx
src/components/ui/toggle-group.tsx:components-ui/toggle-group.tsx
src/lib/omimi-thin-faces.ts:fonts/omimi-thin-faces.ts
src/lib/mochiy-thin-faces.ts:fonts/mochiy-thin-faces.ts
scripts/build-thin-subsets.py:scripts/build-thin-subsets.py
"

[ -d "$TOOLBOX" ] || exit 0
status=0
for pair in $PAIRS; do
  app="${pair%%:*}"; box="$TOOLBOX/${pair#*:}"
  [ -f "$app" ] && [ -f "$box" ] || continue
  if ! diff -q "$app" "$box" >/dev/null; then
    echo "$app が $box と違う。コピーして rails-toolbox にコミット・push してから、もう一度 push する"
    status=1
  fi
done
exit $status
