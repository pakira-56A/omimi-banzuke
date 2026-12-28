"use client";

import { ErrorMessage } from "@/components/common/error-message";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

// レイアウト（layout.tsx）そのものが落ちたとき。レイアウトの代わりに出るので、html と body を自前で持つ（ヘッダーとフッターは出ない）。
// metadata は使えないので、タイトルは <title> で出す
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="ja" className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col">
        <title>{APP_NAME}</title>
        <ErrorMessage {...props} />
      </body>
    </html>
  );
}
