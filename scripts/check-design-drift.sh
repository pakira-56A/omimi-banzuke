#!/bin/sh
# push 予定のコミットが src/ を変えたのに docs/design.md を変えていないとき、警告を出して記録する（止めない）。
# 誤検知が少ないと分かったら止める側へ上げる。記録: .harness-log/design-drift.log（git 管理外）
BASE=$(git rev-parse --verify -q @{upstream} || echo origin/main)
CHANGED=$(git diff --name-only "$BASE"...HEAD 2>/dev/null)
echo "$CHANGED" | grep -q '^src/' || exit 0
echo "$CHANGED" | grep -q '^docs/design.md$' && exit 0
mkdir -p .harness-log
echo "$(date +%F) $(git rev-parse --short HEAD) src/ を変えたが docs/design.md は未変更" >> .harness-log/design-drift.log
echo "注意: src/ を変えたけど docs/design.md を変えてへん。仕様が変わってへんか確かめる（止めへん）"
exit 0
