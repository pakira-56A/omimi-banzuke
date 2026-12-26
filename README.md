# お耳が中毒番付

> なーんか脳を焼かれた気がする曲を、布教しよう！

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
  C -->|投稿する| D
  B -->|投稿者名| G
  D & F & G -->|曲を選ぶ| B
  B & D -->|編集| H
  H -->|更新する| D
```

| 画面 | できること |
|---|---|
| ① ホーム（番付） | 全投稿一覧と人気順を切り替える。部門と中毒ポイントで絞る。絞り込んで再生する。投稿カードには曲名・動画の投稿者名・再生回数・ひとことが出る |
| ② 曲のページ | 再生、お気に入り、X シェア。動画の投稿者名と再生回数、ひとことを見る。自分の投稿なら編集・削除。他人の投稿は、ログインしていれば「🏴 曲じゃないかも？」で通報する |
| ③ 投稿（要ログイン） | YouTube を探すか、URL を貼って投稿する |
| ④ マイページ（要ログイン） | 自分の投稿を見る。プロフィールを編集する |
| ⑤ お気に入り（要ログイン） | お気に入りにした曲を見る |
| ⑥ 投稿者の投稿一覧 | その人の投稿を見る（URL はユーザーID） |
| ⑦ 投稿の編集（要ログイン） | 自分の投稿を直す |
| ⑧ 利用規約・プライバシーポリシー | 「その他」メニューから開く |

このほかに、通報で隠れた投稿を戻すか消すかを決める画面（`/owner`。オーナーだけ）がある。

- 「投稿」「マイページ」「お気に入り」へはフッターから移る。
- ヘッダーの検索は、曲名・投稿者名・動画の投稿者名（YouTube のチャンネル名）で投稿済みの曲を探し、候補から曲のページへ移る。
- 再生の小窓は、画面を移っても、ログイン・ログアウトしても消えず、同じ曲の同じ位置から続く。
- 曲のページのリンクを貼ると、ページタイトルは「お耳が中毒番付-<動画タイトル>」になる。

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
    text channel_title "動画の投稿者名（投稿した時点）"
    integer view_count "再生回数（投稿した時点）"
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
