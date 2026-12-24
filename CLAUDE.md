# お耳が中毒番付 — 作業ルール

仕様の正本は [docs/design.md](docs/design.md)。仕様が変わったら design.md と README.md を直す。
オーナーが決めた事は [docs/decisions.md](docs/decisions.md) に1行ずつ残す。レビュー・提案の前に先に読み、ぶつかる案は「決定済みと衝突」と書く。
サブエージェントに作業を渡すときは [docs/delegate-template.md](docs/delegate-template.md) の3点（範囲・終わりの条件・止める条件）を付ける。

## コードの書き方（後で直すのではなく、最初からこう書く）
- 部門名・推しポイント・上限値（検索回数、再生回数、文字数など）は定数ファイル1か所（`src/lib/constants.ts`）にまとめる。画面に直接書かない
- 2回使う見た目や処理は、部品・関数に分けて呼び出す
- ログイン、入力チェック、UI部品などは自作せず、実績のあるライブラリを使う（画面部品は shadcn/ui）
- 1ファイルに役割を詰め込まない。画面・データ取得・計算を分ける

## 運用
- 土台と画面モックの段階: Issue・PR なしで main に直接 push
- 文書だけの修正: いつでも main に直接 push
- 本実装（ログイン・DB・投稿・投票）から: 機能ごとに 1 Issue・1 PR。Issue はモックの承認直後にまとめて立てる
- PR は下書き（`--draft`）で作り、手元の確認が通ってから「レビュー待ち」にする。修正はまとめて push。レビューは PR ごとに1回。マージはオーナー
- git 操作は AI担当が行う
- 1回の会話では1画面か1機能だけ作る
- 重い作業はサブエージェントに任せる
- 画面モックは、オーナーが「作って」と言うまで作らない

## CI・テスト
- `npm run check` の1本で、lint・型チェック・未使用コードの検出（knip）・重複の検出（jscpd）・build を回す。push 前の git フックでも同じものを回す
- CI は pull_request のときだけ。下書き PR は飛ばす。文書だけの変更では回さない。古い実行は取り消す（GitHub の無料枠の節約）
- テストはモックでは書かず、本実装で機能と一緒に書く

## 機械で止めているもの
- push 前の `npm run check`（`.husky/pre-push`）。`npm install` で有効になる
- PR の CI（`.github/workflows/ci.yml`）。失敗は PR に赤で出るだけで、マージは止まらない
- 下書きでない PR の作成（`.claude/hooks/require-draft-pr.sh`）。このリポジトリを開いた Claude Code の会話で効く
- ほかのルール（定数を1か所にまとめる、部品を自作しない、役割を分ける、運用の約束）は指示書のみ

## 除外の決まり
- 重複の検出は `src/` だけ。`globals.css` は、明るい配色と暗い配色が同じ並びになるので外している
- フォントの利用条件の文書（`src/assets/fonts/*-OFL.txt`）も、同じ文面が並ぶので重複の検出から外している
- `src/components/ui/`（shadcn が生成した部品）の未使用 export は `knip.jsonc` で外している
- `constants.ts` の `LIMITS` はまだ画面で使わへんので `/** @public */` を付けている。使い始めたら消す
