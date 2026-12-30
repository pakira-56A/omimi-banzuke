# 開発の手順

> README の「開発」から移した、手元で動かすときのコマンドと注意。

Node は `.nvmrc` の版を使う。
Vercel の Node は `package.json` の `engines` で決まる（22系に固定。上げるときは両方直す）。

| コマンド | すること |
|---|---|
| `npm install` | 依存を入れる。push 前の確認（git フック）もここで有効になる |
| `npm run dev` | 手元で画面を開く |
| `npm run check` | 次をまとめて回す<br>・lint<br>・型チェック<br>・未使用コード<br>・重複<br>・テスト<br>・build |
| `npm test` | テストだけ回す（DB のきまりは、メモリ上の Postgres に `drizzle/` の SQL を流して確かめる。本物の DB にはつながない） |
| `npm run db:generate` | `src/db/schema.ts` を変えたあと、テーブルを作る・変える SQL を `drizzle/` に作る（DB にはつながない） |
| `npm run db:migrate` | `drizzle/` の SQL を、`DATABASE_URL` の DB に流す |

- **`drizzle/` に SQL を足した PR は、マージの前に本番の DB へ流す。** main にマージするとすぐ公開され、テーブルや列が無いままだとその画面が落ちる（例：`search_usages` が無いと投稿画面が開けない）。順番は次のとおり。
  1. PR のブランチを手元に出し、`DATABASE_URL` が本番の DB を指しているのを確かめる。
  2. `npm run db:migrate` を流し、エラーなしで終わるのを確かめる（流し済みの SQL は飛ばされる）。
  3. PR をマージする。
- **列やテーブルを消す SQL だけは逆で、マージして公開が済んでから本番の DB へ流す。** 先に消すと、公開中の古いコードが無い列を読んで落ちる（例：`users` の列を先に消すと、Google ログインが失敗する）。流したあとは、その列を読む版へ公開を戻さない。
- 環境変数の名前は `.env.example` にある。手元では `.env.local` を作って値を書く（git 管理外）。公開先は Vercel の環境変数に入れる。
- `DATABASE_URL` やログインの環境変数が無くても `npm run check` は通る（DB への接続は、使うときまで作らない）。
- `DATABASE_URL` が無いまま `npm run dev` で開くと、一覧の代わりに「データを読み込めなかったよ〜！」が出る。
- Google ログインを手元で試すには、`.env.local` に `DATABASE_URL`・`AUTH_SECRET`・`AUTH_GOOGLE_ID`・`AUTH_GOOGLE_SECRET` を書いて `npm run dev` で開く。Google Cloud の「承認済みのリダイレクト URI」には `http://localhost:3000/api/auth/callback/google`（手元）と `https://omimi-banzuke.vercel.app/api/auth/callback/google`（公開先）を登録する。
- 投稿と動画を探す機能を手元で試すには、さらに `YOUTUBE_API_KEY`（YouTube Data API v3 の鍵）も書く。無いと「YouTube に確かめられなかったよ〜！」が出る。テストは偽の返事を使うので、鍵は要らない。
- `npm run start`（本番と同じ動かし方）を手元で使うときだけ、`AUTH_TRUST_HOST=true` も要る（`npm run dev` と Vercel では要らない）。
- Vercel の PR ごとの試し用 URL では Google ログインはできない（その URL を Google Cloud に登録していないため）。
- push の前に `npm run check` が自動で回る。
- CI は下書きでない PR だけで回る。文書だけの変更では回らない。
- 部門名・中毒ポイント・上限値は `src/lib/constants.ts` にまとめる。
