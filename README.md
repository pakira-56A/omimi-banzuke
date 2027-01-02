# [お耳が中毒番付](https://omimi-banzuke.vercel.app)
なーんか脳を焼かれた気がする曲を、布教しよう！

[![お耳が中毒番付](src/app/opengraph-image.png)](https://omimi-banzuke.vercel.app)

### マイナーだけど脳に残る中毒性のある曲を、投稿・お気に入りして再生・シェアするアプリ

- お気に入り登録された数がそのまま順位（中毒者数順）になるよ。同じ数の曲は同じ順位（1位が3曲なら、次は4位）
- 曲は YouTube から投稿し、聴くと出ると**思う**もの（`ドーパミン` `セロトニン` `微笑み`）と、中毒ポイント（声・歌い方・歌詞・音・リズム）を添える  
- 未ログインでも閲覧・視聴・Xシェアと、投稿画面への入力ができ、ログインすると投稿・お気に入りが可能
- ヘッダーのボタンでログインすると、マイページへ移る（名前とアイコンをすぐ変えられる）
- 自分が投稿した一覧もXシェアできます

### 紹介動画（約2分・音あり）

https://github.com/user-attachments/assets/836d784d-fc02-4c48-a299-bdd28a2bb743
　

### 解説記事・ユーザーの反応
<a href="https://qiita.com/pakira-56A/items/44b69edd84a755883c83">
  <img width="400" alt="【個人開発】脳を焼かれた曲を布教するアプリ「お耳が中毒番付」を作りました" src="https://github.com/user-attachments/assets/c17d64f5-f105-4a0b-9dda-d85df9fbf9aa" />
</a>


## 作った理由
- 脳を焼かれた腹いせに、誰かに聴かせたい気持ちをぶつけたかったから😭  
- もう一人で抱えきれなくなったから😭
- みんなが中毒になった曲をリピートして聴きたかったから
____
## 画面と画面遷移

![画面遷移図](docs/readme-images/screen_flow.webp)

## 工夫した点

面白がりながら投稿や視聴をしたくなるよう、UI/UX にこだわった。

**ちょっときもい世界観**

- マイナーな曲や中毒性のある曲には、いろんな意味で少しキモい作品もあるので、アプリ名と色味も少しキモくした
- キモい曲の投稿も大歓迎だと伝わるようにした

**言葉と書体で演出**

- 投稿するときは「聴くと何が出るとおもう？」、再生するときは「何を出したい？」という言葉で、`ドーパミン`・`セロトニン`・`微笑み` を選ぶ
- 選んだものによって書体が変わり、ワクワクを演出する
- X でシェアしたときに出る OGP 画像（投稿ごとに作る画像）も、部門によって書体が変わる（右の画像は上から `ドーパミン`・`セロトニン`・`微笑み`）  
  |<img src="docs/readme-images/16_font_change.gif" alt="部門を切り替えると、一覧の書体が変わる" width="300">|<img src="docs/readme-images/18_words_change.gif" alt="投稿画面で選んだものに合わせて、質問の書体が変わる" width="300">|<img src="docs/readme-images/20_ogp_fonts.png" alt="OGP 画像の書体が、ドーパミン・セロトニン・微笑みの部門ごとに違う" width="300">|
  |--|--|--|

**行き止まりを作らない**

- 投稿方法は、YouTube の検索フォームから探すか、URL を指定するかの2つ。URL を指定する場合は YouTube を別タブで開くボタンがあるので、そのままコピペできる  
- 検索して投稿が無いときや、一覧に曲が無いときは、投稿画面へのボタンかログインボタンを出して、次の操作を促す  
- 未ログインで投稿を書き始めても、ログインして戻ると入力が残る
- 再生できない曲は自動で飛ばして、どの曲を飛ばしたかをお知らせする  
  |<img src="docs/readme-images/17_post_methods.gif" alt="検索フォームから探すか、YouTube を開いて URL を貼るかを選べる" width="300">|<img src="docs/readme-images/14_search_to_post.gif" alt="無い曲名を入力すると、投稿への案内が出る" width="300">|
  |--|--|

**視聴を邪魔しない**

- 画面を移っても再生が途切れないので、聴きながら次の投稿を探せる
- 再生中の投稿の詳細を見たり、X でシェアしたりできる
- 絞り込んで再生するときは、条件を選ぶたびに、ボタンの上の「N件（合計の再生時間）を」が変わる
- お気に入り・自分の投稿・センシティブは、行ごとに「ふくむ／だけ／除く」から選べる（センシティブは、投稿者が `#センシティブ` の印を付けた曲。一覧では隠さず、流したくない人は「除く」で外せる）
- 「一覧で見る」を押すと、絞り込んだ曲が再生リストの画面に並び、流す前に中身を確かめられる  
  |<img src="docs/readme-images/15_page_continues.gif" alt="一覧で曲を流したまま曲のページへ移っても、再生が続く" width="300">|<img src="docs/readme-images/13_filter_count.gif" alt="条件を選ぶと、ボタンの上の件数と合計の再生時間が変わる" width="300">|
  |--|--|

**未知と出会える・布教しがいがある**

- 投稿できるのは、再生回数が300万回以下の動画だけ
- YouTube のチャンネル名でも検索できるので、好きなアーティストの投稿を探せる
- 趣味の合う投稿者を見つけたら、その人の投稿だけに絞って聴ける
- 自分の投稿一覧だけでなく、ほかの投稿者の投稿一覧も X でシェアできる。OGP 画像には「（投稿者名）は この曲が中毒！？」と出る
- X でシェアすると、投稿者のひとことが OGP 画像に反映される  
- X のシェア文には、ハッシュタグ [`#お耳が中毒番付`](https://x.com/search?q=%23お耳が中毒番付&src=typed_query) [`#RUNTEQ祭`](https://x.com/search?q=%23RUNTEQ祭&src=typed_query) が自動で入る（曲のシェアも、投稿一覧のシェアも同じ）
- シェアしたあとは、[X で `#お耳が中毒番付`](https://x.com/search?q=%23お耳が中毒番付&src=typed_query) を押すと、ほかの人がシェアした曲も探せる
- 一覧の下の「皆の感想を X で見る」ボタン（X はロゴ）からも、X の `#お耳が中毒番付` の投稿（最新順）を見られる
  |<img src="docs/readme-images/19_ogp_comment.png" alt="投稿者のひとことが入った OGP 画像" width="300">|<img src="docs/readme-images/21_user_ogp.png" alt="投稿者の投稿一覧をシェアしたときの OGP 画像。投稿者名が入る" width="300">|<img src="docs/readme-images/22_x_search.png" alt="X で #お耳が中毒番付 を検索した実際の画面。シェアされた曲が OGP 画像つきで並ぶ" width="300">|
  |--|--|--|

**断念したこと**😭
- 再生中の映像を隠して音だけで聴けるようにしたかったが、YouTube の規定で非表示にできないため、断念した

____

## 機能一覧

### ログインなしで使える機能

<table>
  <tr><th align="center" nowrap>番付（全投稿一覧／中毒者数順）</th><th align="center" nowrap>絞り込んで再生</th></tr>
  <tr><td align="center"><img src="docs/readme-images/01_ranking.gif" alt="番付" width="250"></td><td align="center"><img src="docs/readme-images/02_filter.gif" alt="絞り込んで再生" width="250"></td></tr>
  <tr><td align="center" nowrap>中毒者数順は、お気に入りの多い順に並ぶ（同じ数は同じ順位）</td><td align="center" nowrap>部門・中毒ポイント・再生対象で絞り、続けて再生できる</td></tr>
</table>

<table>
  <tr><th align="center" nowrap>投稿カードと曲のページ</th><th align="center" nowrap>曲の検索</th></tr>
  <tr><td align="center"><img src="docs/readme-images/03_detail.png" alt="曲のページ" width="250"></td><td align="center"><img src="docs/readme-images/04_search.gif" alt="曲の検索" width="250"></td></tr>
  <tr><td align="center" nowrap>サムネイルの右に動画の投稿者名と再生回数、下に曲名とひとこと</td><td align="center" nowrap>曲名・投稿者名・チャンネル名から探せる</td></tr>
</table>

<table>
  <tr><th align="center" nowrap>途切れない再生の小窓</th><th align="center" nowrap>投稿者ごとの一覧</th></tr>
  <tr><td align="center"><img src="docs/readme-images/06_player.gif" alt="再生の小窓" width="250"></td><td align="center"><img src="docs/readme-images/11_user.png" alt="投稿者ごとの一覧" width="250"></td></tr>
  <tr><td align="center" nowrap>画面を移っても、同じ位置から再生が続く</td><td align="center" nowrap>気になる投稿者の投稿を、まとめて見られる</td></tr>
</table>

### ログインすると使える機能

<table>
  <tr><th align="center" nowrap>YouTube を探して投稿</th><th align="center" nowrap>URL を貼って投稿</th></tr>
  <tr><td align="center"><img src="docs/readme-images/07_post.gif" alt="YouTube を探して投稿" width="250"></td><td align="center"><img src="docs/readme-images/07_post_url.png" alt="URL を貼って投稿" width="250"></td></tr>
  <tr><td align="center" nowrap>曲名や歌手名で探し、ひとことを添えて投稿する</td><td align="center" nowrap>秒数つきの URL なら、その秒から再生する</td></tr>
</table>

<table>
  <tr><th align="center" nowrap>投稿の編集</th><th align="center" nowrap>投稿の削除</th></tr>
  <tr><td align="center"><img src="docs/readme-images/08_edit.gif" alt="投稿の編集" width="250"></td><td align="center"><img src="docs/readme-images/08_delete.png" alt="投稿の削除" width="250"></td></tr>
  <tr><td align="center" nowrap>自分の投稿を、あとから編集できる</td><td align="center" nowrap>確認をはさんで、自分の投稿を削除できる</td></tr>
</table>

<table>
  <tr><th align="center" nowrap>お気に入り登録・X シェア</th><th align="center" nowrap>お気に入り一覧</th></tr>
  <tr><td align="center"><img src="docs/readme-images/05_song.gif" alt="お気に入り登録・X シェア" width="250"></td><td align="center"><img src="docs/readme-images/10_favorites.png" alt="お気に入り一覧" width="250"></td></tr>
  <tr><td align="center" nowrap>曲を登録できる（シェアはログイン不要）</td><td align="center" nowrap>お気に入りにした曲を、まとめて見られる</td></tr>
</table>

<table>
  <tr><th align="center" nowrap>マイページ</th><th align="center" nowrap>通報「🏴 曲じゃないかも？」</th></tr>
  <tr><td align="center"><img src="docs/readme-images/09_profile.gif" alt="マイページ" width="250"></td><td align="center"><img src="docs/readme-images/12_report.gif" alt="通報" width="250"></td></tr>
  <tr><td align="center" nowrap>自分の投稿の確認と、プロフィールの編集ができる</td><td align="center" nowrap>曲ではなさそうな、他人の投稿を通報できる</td></tr>
</table>


____
## 制作時間（約66時間）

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
    section 公開後の改善
    12/27(日) 秒数つき再生、中毒者順、README 約3時間        :done, d8, 2026-12-27, 1d
    12/28(月) X シェアの文、紹介動画、テストの追加 約9時間半 :done, d9, 2026-12-28, 1d
    12/29(火) 動画を探す画面の直し、レビューの指摘 約3時間   :done, d10, 2026-12-29, 1d
    12/30(水) 未ログインでの入力、アクセス解析 約7時間       :done, d11, 2026-12-30, 1d
    12/31(木) センシティブの印、再生リスト 約3時間           :done, d12, 2026-12-31, 1d
    01/01(金) スマホの表示の直し、README の撮り直し 約8時間  :done, d13, 2027-01-01, 1d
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
  users ||--o{ edit_usages : "編集・削除・保存の回数"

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
    boolean sensitive "投稿者が付けるセンシティブの印"
    text channel_title "動画の投稿者名（投稿した時点）"
    integer view_count "再生回数（投稿した時点）"
    integer start_seconds "再生を始める秒。空なら頭から"
    integer duration_seconds "動画の長さ（秒。投稿した時点）。空でもよい"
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
    text line_key PK "通報した人の印（アカウントと曲から作る。列の名前は回線で数えていたころのまま）"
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
  edit_usages {
    text user_id PK, FK
    text kind PK "post か profile"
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

![構成図](docs/readme-images/architecture.png)

| カテゴリ | 技術 |
| ---- | ---- |
| フロントエンド | Next.js 16（App Router）, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, [BudouX](https://github.com/google/budoux)（シェア画像の改行） |
| バックエンド | Next.js の Server Actions（Node 22）, zod |
| データベース | PostgreSQL（[Neon](https://neon.com/)）, Drizzle ORM |
| インフラ | [Vercel](https://vercel.com/) |
| アクセス解析 | [Vercel Web Analytics](https://vercel.com/docs/analytics) |
| 認証 | [Auth.js](https://authjs.dev/)（Google ログイン） |
| API | YouTube Data API v3, YouTube IFrame Player API |
| テスト | Vitest, PGlite（メモリ上の Postgres） |
| 検査・CI | ESLint, knip, jscpd, husky, GitHub Actions |

※ Claude codeを使ったAI駆動開発です。  
- サーバー代を課金をしたくなかったこととから、基本的にVercelと相性の良く無料で運用できるものを選びました
- 私自身はベーシック認証で会員登録/ログインする操作が煩わしくて嫌いなので、実装するならGoogle認証一択
