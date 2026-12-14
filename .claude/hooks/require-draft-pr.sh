#!/bin/sh
# gh pr create に --draft が無ければ止める（下書き PR は CI を回さないため）
python3 -c '
import json, re, sys
cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
m = re.search(r"(?:^|[;&|\n])\s*gh\s+pr\s+create\b", cmd)
if m and not re.search(r"(?:^|\s)(--draft|-d)(?:\s|$)", cmd[m.end():]):
    print("PR は --draft を付けて作る（手元の確認が通ってから「レビュー待ち」にする）", file=sys.stderr)
    sys.exit(2)
'
