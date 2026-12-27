# [お耳が中毒番付](https://omimi-banzuke.vercel.app)
なーんか脳を焼かれた気がする曲を、布教しよう！

![お耳が中毒番付](src/app/opengraph-image.png)


## 概要

**マイナーだけど脳に残る中毒性のある曲を、投稿・お気に入りして再生・シェアするアプリです。**  

動画の面白さやなく、**耳で中毒になるか**でお気に入りします。  
お気に入りの数がそのまま順位になります（投票ボタンはありません）。

曲は YouTube から投稿し、聴くと出るもの（`ドーパミン`・`セロトニン`・`微笑み`）と、中毒ポイント（声・歌い方・歌詞・音・リズム）を添えます。  
未ログインでも閲覧・視聴・シェアができ、ログインすると投稿・お気に入りができます。

## 作った理由

脳を焼かれた腹いせに、誰かに聴かせたい気持ちをぶつけたかったから。  
もう一人で抱えきれなくなったからです。

## 工夫した点

面白がりながら投稿や視聴をしたくなるよう、UI/UX にこだわりました。

**言葉と書体で演出**

- 投稿するときは「聴くと何が出るとおもう？」、再生するときは「何を出したい？」という言葉で、`ドーパミン`・`セロトニン`・`微笑み` を選びます
- 選んだものによって書体が変わり、ワクワクを演出します

**行き止まりを作らない**

- 投稿方法は、YouTube の検索フォームから探すか、URL を指定するかの2つです。URL を指定する場合は YouTube を別タブで開くボタンがあるので、そのままコピペできます
- 検索して投稿が無いときや、一覧に曲が無いときは、投稿画面へのボタンかログインボタンを出して、次の操作を促します

**視聴を邪魔しない**

- 画面を移っても再生が途切れないので、聴きながら次の投稿を探せます
- 再生中の投稿の詳細を見たり、X でシェアしたりできます

**未知と出会える・布教しがいがある**

- 投稿できるのは、再生回数が300万回以下の動画だけです
- X でシェアすると、投稿者のひとことが OGP 画像に反映されます

**断念したこと**😭
- 再生中の映像を隠して音だけで聴けるようにしたかったのですが、YouTube の規定で非表示にできないため、断念しました



## 機能一覧

- ホーム（番付）で、全投稿一覧と中毒者順（お気に入りの多い順）を切り替える
- 部門と中毒ポイントで絞り、絞り込んだ曲を再生する
- 投稿カードと曲のページに、曲名・動画の投稿者名・再生回数・ひとことを出す
- ヘッダーの検索で、曲名・投稿者名・動画の投稿者名（YouTube のチャンネル名）から曲を探す
- 曲のページで、再生・お気に入り・X シェアをする（ページタイトルは「お耳が中毒番付-<動画タイトル>」）
- 再生の小窓は、画面を移っても、ログイン・ログアウトしても、同じ位置から再生が続く
- YouTube を探すか URL を貼って投稿する（要ログイン）
- 秒数つきの YouTube の URL（`?t=90` など）で投稿した曲は、その秒から再生する
- 自分の投稿を編集・削除する（要ログイン）
- マイページで、自分の投稿を見て、プロフィールを編集する（要ログイン）
- お気に入りにした曲を見る（要ログイン）
- 投稿者ごとの投稿一覧を見る（URL はユーザーID）
- 他人の投稿を「🏴 曲じゃないかも？」で通報する（要ログイン）
- 通報で隠れた投稿を、戻すか消すか決める（`/owner`。オーナーだけ）
- 利用規約・プライバシーポリシーを「その他」メニューから開く


## 制作時間

作業した日の合計で、オーナーの申告。
**合計 32時間半〜**（時間が未記録の日を除く）。

```mermaid
%%{init: {'theme':'base', 'gantt':{'barHeight':28,'barGap':10,'leftPadding':90}, 'themeCSS':'.taskText,.taskTextOutsideRight,.taskTextOutsideLeft,.sectionTitle{font-weight:800 !important;}', 'themeVariables':{'doneTaskBkgColor':'#bfe6b8','doneTaskBorderColor':'#3f9a4a','taskBkgColor':'#ffd59e','taskBorderColor':'#e08a1e','taskTextColor':'#1a1a1a','taskTextDarkColor':'#1a1a1a','taskTextOutsideColor':'#1a1a1a'}}}%%
gantt
    dateFormat YYYY-MM-DD
    axisFormat %m／%d(月)
    tickInterval 1week
    weekday monday
    section 準備
    12/14(月) 設計（時間は未記録）              :d1, 2026-12-14, 1d
    12/15(火) 土台と番付画面のモック（未記録）  :d2, 2026-12-15, 1d
    12/22(火) 投稿画面のモック（未記録）        :d3, 2026-12-22, 1d
    section 制作
    12/23(水) 全画面のモックと見直し 9時間      :done, d4, 2026-12-23, 1d
    12/24(木) 公開、DB と Google ログイン 9時間 :done, d5, 2026-12-24, 1d
    12/25(金) 投稿・お気に入り・再生の小窓 7時間 :done, d6, 2026-12-25, 1d
    12/26(土) 通報、見た目の直し、応募の準備 7時間半 :done, d7, 2026-12-26, 1d
```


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
  C -->|投稿する| D
  B -->|投稿者名| G
  D & F & G -->|曲を選ぶ| B
  B & D -->|編集| H
  H -->|更新する| D
```

## ER 図（データベース）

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
    text channel_title "動画の投稿者名（投稿した時点）"
    integer view_count "再生回数（投稿した時点）"
    integer start_seconds "再生を始める秒。空なら頭から"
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

## 技術

| カテゴリ | 技術 |
| ---- | ---- |
| フロントエンド | Next.js 16（App Router）, React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| バックエンド | Next.js の Server Actions（Node 22）, zod |
| データベース | PostgreSQL（[Neon](https://neon.com/)）, Drizzle ORM |
| インフラ | [Vercel](https://vercel.com/) |
| 認証 | [Auth.js](https://authjs.dev/)（Google ログイン） |
| API | YouTube Data API v3, YouTube IFrame Player API |
| テスト | Vitest, PGlite（メモリ上の Postgres） |
| 検査・CI | ESLint, knip, jscpd, husky, GitHub Actions |
