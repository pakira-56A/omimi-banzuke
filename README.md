# お耳が中毒番付

> なーんか脳焼かれた気がする曲を投稿・シェアしよう！

マイナーだけど脳に残る中毒性のある曲を、投稿・お気に入りして再生・シェアするアプリです。
動画の面白さやなく、**耳で中毒になるか**でお気に入りする（お気に入り数が順位になる。投票ボタンは無い）。

部門は `ドーパミン` `セロトニン` `微笑み` の3つ。

## 画面と画面遷移

```mermaid
flowchart LR
  A["① ホーム"]
  B["② 曲のページ"]
  C["③ 投稿"]
  D["④ マイページ"]
  F["⑤ お気に入り"]
  G["⑥ 投稿者の一覧"]
  H["⑦ 投稿の編集"]
  E["⑧ 規約"]

  A -->|曲名| B
  A -->|投稿| C
  A -->|自分の名前| D
  A -->|お気に入り| F
  A -->|投稿者名| G
  A -->|その他| E
  C -->|投稿する| G
  D & F & G -->|曲を選ぶ| B
  B & D -->|編集| H
  H -->|更新する| D
```

| 画面 | できること |
|---|---|
| ① ホーム（番付） | 全投稿一覧と人気順を切り替える。部門と中毒ポイントで絞る。絞り込んで再生する |
| ② 曲のページ | 再生、お気に入り、X シェア。自分の投稿なら編集・削除 |
| ③ 投稿（要ログイン） | YouTube を探すか、URL を貼って投稿する |
| ④ マイページ（要ログイン） | 自分の投稿を見る。プロフィールを編集する |
| ⑤ お気に入り（要ログイン） | お気に入りにした曲を見る |
| ⑥ 投稿者の投稿一覧 | その人の投稿を見る（URL はユーザーID） |
| ⑦ 投稿の編集（要ログイン） | 自分の投稿を直す |
| ⑧ 利用規約・プライバシーポリシー | 「その他」メニューから開く |

「投稿」「マイページ」「お気に入り」はフッターから、検索の候補からは曲のページへ移る。

## 全画面の共通部分

| 場所 | 中身 |
|---|---|
| ヘッダー | 左：ロゴ（未ログインは Google ログインのボタン）／中：投稿済みの曲を探すフォーム／右：縦3点の「その他」メニュー |
| フッター | 🏠 ホーム・💬 投稿・❤️ お気に入り・👤 マイページ（今いる画面は色を反転） |
| 再生の小窓 | 曲を流している間だけ、フッターのすぐ上に横長で出る（スマホ・PC とも。YouTube のプレーヤーと操作ボタンを並べる。スマホは縮小／拡大を切り替える。PC はいつも拡大表示） |
| 画面の地 | 薄紫に、同じ色みで少しだけ濃い水しぶき模様 |
| リンクを貼ったときの画像 | 曲のページはひとこと、投稿者ページはユーザー名入り。ほかは共通の1枚（耳のイラスト・アプリ名・キャッチコピー） |
| モーダル | 選ぶ・変える・入力するモーダルは、外側をタップしても閉じない（×ボタンと中のボタンで閉じる）。削除の確認だけは、外側のタップでも閉じる |
| 文字のフォント | 見出し・ロゴ・順位の数字は RocknRoll One、本文・ボタン・タブ・入力欄は M PLUS Rounded 1c（見出しと丸みをそろえる）。部門名と曲のページのひとことは、シェア画像と同じ部門ごとの書体（セロトニン＝Kaisei Decol、ドーパミン＝少し細くした Omimi Gothic、微笑み＝少し細くした Mochiy Pop One） |

## DB の表（ER 図）

定義は `src/db/schema.ts`。

```mermaid
erDiagram
  direction LR
  users ||--o{ songs : "投稿する"
  users ||--o{ favorites : "お気に入りにする"
  songs ||--o{ favorites : "お気に入りにされる"
  songs ||--o{ song_oshi_points : "中毒ポイントを持つ"
  songs ||--o{ song_reports : "通報される"
  users ||--o{ search_usages : "検索の回数"
  users ||--o{ favorite_usages : "お気に入りの回数"

  users {
    text id PK
    text google_sub UK
    text name
    text icon_url "空でもよい"
    timestamptz created_at
  }
  songs {
    text id PK
    text youtube_video_id UK
    text title
    category category "部門"
    text comment "ひとこと。空でもよい"
    text user_id FK
    timestamptz created_at
    timestamptz fetched_at
    timestamptz hidden_at "通報で隠れた時刻"
  }
  song_oshi_points {
    text song_id PK, FK
    oshi_point oshi_point PK
  }
  favorites {
    text user_id PK, FK
    text song_id PK, FK
    timestamptz created_at
  }
  song_reports {
    text song_id PK, FK
    text line_key PK "通報した回線の印"
  }
  search_usages {
    text user_id PK, FK
    date day PK
    integer count
    integer video_lookups
  }
  favorite_usages {
    text user_id PK, FK
    timestamptz window_start PK
    integer count
  }
  search_caches {
    text keyword PK
    jsonb result
    timestamptz fetched_at
  }
  report_usages {
    text line_key PK
    timestamptz window_start PK
    integer count
  }
```

`search_caches`（検索結果の控え）と `report_usages`（通報の回数）は、ほかの表とつながらない。

## 制作時間

どんな作業にどれくらい時間を使ったかの記録。時間は作業した日の合計で、オーナーの申告。

| 日付 | 時間 | やったこと |
|---|---|---|
| 2026-12-14 | 未記録 | 設計書とREADMEを作成<br>作業ルールを作成<br>画面遷移図と再生のきまりを決定 |
| 2026-12-15 | 未記録 | 土台を作成<br>番付画面のモック<br>ヘッダーとフッターのモック |
| 2026-12-22 | 未記録 | 投稿画面のモック |
| 2026-12-23 | 9時間 | 残りの全画面のモック<br>ログイン状態での出し分け<br>見た目の定数化（デザインシステム）<br>リファクタ<br>初めて触る人の目線のレビュー<br>色の基準のレビュー |
| 2026-12-24 | 9時間 | 昼から翌 2:00 まで<br>色・文字・ロゴ・再生の小窓の仕上げ<br>Vercel で公開<br>DB の土台と Google ログイン<br>一覧・投稿・お気に入り・プロフィールを DB につなぐ<br>シェア画像<br>利用規約とプライバシーポリシー |
| 2026-12-25 | 7時間 | 曲の投稿・編集・削除<br>お気に入りの保存と人気順<br>名前とアイコンの保存<br>再生の小窓で実際に曲を流す<br>お知らせと入力エラーの見た目<br>中毒ポイントに「歌い方」を追加<br>部門ごとの書体とアイコン<br>最初の表示を軽くする |
| **合計** | **25時間〜** | 未記録の日を除く |

## 資料

- 公開の URL: https://omimi-banzuke.vercel.app （main にマージすると自動で新しくなる）
- 設計書: [docs/design.md](docs/design.md)
- 今の段階: Google ログインは本物（Auth.js）。ホーム・曲のページ・お気に入り・マイページ・投稿者の投稿一覧・ヘッダーの検索は、DB の中身を出す。曲の投稿・編集・削除、お気に入りの保存、YouTube で動画を探す機能、マイページの ⚙️ で変えた名前とアイコンの保存も本物。再生の小窓は YouTube のプレーヤーで実際に曲が流れる。利用規約・プライバシーポリシーの画面もある。

## 本実装の進め方

RUNTEQ祭の応募（2026-12-26 23:59 締め切り）に間に合わせる順番。
人の手続きで待ちが出るもの（公開先・鍵の発行）を先に済ませる。

応募すると知らない人が触り始めるので、使う人に見える直しは応募の前に入れる。

### 進み具合（2026-12-26 時点）

```mermaid
%%{init: {'theme':'base',
 'gantt':{'barHeight':26,'barGap':10,'topPadding':50,'leftPadding':150,'displayMode':'compact'},
 'themeCSS':'.taskText,.taskTextOutsideRight,.taskTextOutsideLeft,.sectionTitle{font-weight:800 !important;} .grid .tick text{display:none !important;} rect[id*=-w]{fill:#ececec !important;stroke:#9a9a9a !important;} .critText0,.critText1,.critText2,.critText3,.activeText0,.activeText1,.activeText2,.activeText3{fill:#fff !important;} .taskTextOutsideRight,.taskTextOutsideLeft{fill:#1a1a1a !important;} .sectionTitle0{fill:#6b6b6b !important;} .sectionTitle1{fill:#3f9a4a !important;} .sectionTitle2{fill:#b32d2f !important;} .sectionTitle3{fill:#e08a1e !important;}',
 'themeVariables':{
  'taskBkgColor':'#ffd59e','taskBorderColor':'#e08a1e',
  'activeTaskBkgColor':'#2a7fd6','activeTaskBorderColor':'#1c5fa8',
  'doneTaskBkgColor':'#bfe6b8','doneTaskBorderColor':'#3f9a4a',
  'critBkgColor':'#e0484a','critBorderColor':'#b32d2f',
  'taskTextColor':'#1a1a1a','taskTextDarkColor':'#1a1a1a','taskTextLightColor':'#1a1a1a','taskTextOutsideColor':'#1a1a1a',
  'sectionBkgColor':'#f4f4f4','altSectionBkgColor':'#ffffff','sectionBkgColor2':'#f4f4f4'
 }}}%%
gantt
    title お耳が中毒番付の進み具合（2026年12月）
    dateFormat YYYY-MM-DD
    axisFormat %m/%d
    tickInterval 1day
    weekday monday
    section 📅 日付
    12/24(木) :w1, 2026-12-24, 1d
    12/25(金) :w2, 2026-12-25, 1d
    12/26(土) :w3, 2026-12-26, 1d
    12/27(日) :w4, 2026-12-27, 1d
    12/28(月) :w5, 2026-12-28, 1d
    12/29(火) :w6, 2026-12-29, 1d
    section ✅ 済んだ
    ① Vercel に公開した                       :done, a1, 2026-12-24, 6h
    ② YouTube の API キーを発行した            :done, a2, after a1, 6h
    ③ DB を作り、一覧を DB から出した          :done, a3, after a2, 6h
    ④ Google ログインを作った                  :done, a4, after a3, 6h
    ⑤ 曲の投稿・編集・削除を作った             :done, a5, 2026-12-25, 12h
    ⑥ お気に入り・再生の小窓・部門の書体を作った :done, a6, after a5, 12h
    ⑦ URL なら音楽以外の動画も投稿できるようにした :done, a7, 2026-12-26, 4h
    ⑧ 笑いを微笑みに変え、見た目を直した        :done, a8, after a7, 4h
    ⑨ 通報が3件たまった投稿を自動で隠すようにした :done, a9, after a8, 4h
    ⑩ 全体をレビューし、本番で通しで確かめた     :done, a10, after a9, 4h
    section 🔄 今やっている（12/26（土）23時59分まで）
    ⑪ 画面の細かい直しを入れる（Issue 60） :active, b1, 2026-12-26T16:00, 6h
    ⑫ オーナーが RUNTEQ祭に応募する        :crit, b2, 2026-12-26T20:00, 4h
    section ⏳ これから（応募のあと。日は未定）
    ⑬ 守りの残りを直す（Issue 59）          :c1, 2026-12-27, 1d
    ⑭ 画面の動きのテストを書く（Issue 19）  :c2, 2026-12-28, 2d
```

最初の5つをこの順にした理由は次のとおり。

| 順 | したこと | この順にした理由 |
|---|---|---|
| 1 | Vercel に公開 | 公開の URL が決まらないと、Google ログインの設定ができない |
| 2 | YouTube の API キーの発行 | 発行は人の手続きなので先に済ませた |
| 3 | DB を作り、一覧を DB から出す | ログインも投稿も、保存先が要る |
| 4 | Google ログイン | 投稿は「誰の投稿か」が要るので、投稿より先に作った |
| 5 | 曲の投稿と編集と削除 | 前の3つがそろってから作れる |

- テストは、機能を1つ作るたびに一緒に書いている。2026-12-26 時点で 30 ファイル・327 件あり、`npm test` で全部通る。
  - 書いてある所：ログイン、投稿・編集・削除、お気に入り、通報とオーナーの操作、プロフィールの変更、DB のきまり、YouTube の URL の読み取り、シェア画像の文字、再生の小窓の状態、守りのヘッダー。
  - まだ無い所：ブラウザで画面を通しでなぞるテストと、再生の小窓の動き（再生・停止・拡大／縮小）を画面で確かめるテスト。応募のあとに書く（Issue #19）。応募までは画面の形が変わるので、先に書くと書き直しになるため。
  - デザインシステムは、`npm run check` が色の読みやすさ・型・未使用の部品・重複を見ている。
- テストを書いたら `npm run check` に足す。PR の CI（GitHub Actions）は今あるものを使い、新しく作らない。
- デプロイ用の GitHub Actions は作らない。main にマージされたら Vercel が自動で公開する。

## 開発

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
