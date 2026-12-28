"use client";

import { ErrorMessage } from "@/components/common/error-message";

// DB に届かないなどで画面のデータを取れなかったとき。ヘッダーとフッターは残し、本文の代わりにメッセージと再読み込みボタンを出す
export default function PageError(props: { error: unknown; retry: () => void }) {
  return <ErrorMessage {...props} />;
}
