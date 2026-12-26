// 全ページに付ける、ブラウザ向けの守りのヘッダー（next.config.ts から使う）
export const SECURITY_HEADERS = [
  // ほかのサイトの枠（iframe）の中に、この画面を出させない（だまして押させる手口を止める）。古いブラウザ用と今のブラウザ用の2つ
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // ファイルの種類を、ブラウザに勝手に推測させない
  { key: "X-Content-Type-Options", value: "nosniff" },
  // ほかのサイトへは、ページの場所を渡さずサイト名だけ渡す。YouTube のプレーヤーはサイト名が要るので、何も渡さない設定にはしない
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
] as const;
