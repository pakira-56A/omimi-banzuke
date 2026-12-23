# お耳がヤクチュー番付

> なーんかリピートしちゃう曲を投稿・お気に入りしよう！

マイナーやのに何回もリピートしてしまう曲を、投稿・お気に入りして集めるアプリ。
動画の面白さやなく、**耳で中毒になるか**でお気に入りする（お気に入り数が順位になる。投票ボタンは無い）。

部門は `😌セロトニン` `🤯ドーパミン` `🤣笑い` の3つ。

## 画面と画面遷移

```mermaid
flowchart LR
  A["<div style='text-align:left'>① 番付（トップ）<br>・概要説明<br>・部門と推しポイントで絞る</div>"]
  B["<div style='text-align:left'>② 曲のページ<br>・再生<br>・お気に入り、Xシェア</div>"]
  C["<div style='text-align:left'>③ 投稿（要ログイン）<br>・YouTubeを探すか、URLを貼る</div>"]
  D["<div style='text-align:left'>④ マイページ（要ログイン）<br>・投稿、お気に入り</div>"]
  E["<div style='text-align:left'>⑤ 利用規約・プライバシーポリシー</div>"]

  A -->|曲を選ぶ| B
  A -->|フッター「投稿」| C
  A -->|フッター「マイページ」| D
  A -->|ハンバーガー| E
  C -->|投稿する| B
  C -->|投稿済みの曲やった| B
  D -->|曲を選ぶ| B
  B -->|フッター「ホーム」| A

  classDef l text-align:left
  class A,B,C,D,E l
```

## 全画面の共通部分

| 場所 | 左 | 中 | 右 |
|---|---|---|---|
| ヘッダー | ロゴ（未ログインは Google ログインのボタン） | 投稿済みの曲を探すフォーム | ハンバーガーメニュー |
| フッター | 🏠 ホーム | ➕ 投稿 | 👤 マイページ |

## 資料

- 設計書: [docs/design.md](docs/design.md)
- 今の段階: 土台（Next.js・shadcn/ui・確認コマンド・CI）ができた。画面のモックは番付（トップ）画面とヘッダー・フッターまで

## 開発

Node は `.nvmrc` の版を使う。

| コマンド | すること |
|---|---|
| `npm install` | 依存を入れる。push 前の確認（git フック）もここで有効になる |
| `npm run dev` | 手元で画面を開く |
| `npm run check` | lint・型チェック・未使用コード・重複・build をまとめて回す |

- push の前に `npm run check` が自動で回る。
- CI は下書きでない PR だけで回る。文書だけの変更では回らない。
- 部門名・推しポイント・上限値は `src/lib/constants.ts` にまとめる。
