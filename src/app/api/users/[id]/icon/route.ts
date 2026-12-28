import { connection } from "next/server";

import { getDb } from "@/db/client";
import { selectUserIconValue } from "@/db/users";
import { logError } from "@/lib/log-error";
import { iconResponse } from "@/lib/user-icon";

// マイページで保存したアイコンの画像を返す受け口。一覧や曲のページには、この URL だけを渡す（画像そのものは渡さない）。
// アイコンは未ログインの人にも見せている物なので、ログインは確かめない
export async function GET(request: Request, { params }: RouteContext<"/api/users/[id]/icon">) {
  await connection();
  const { id } = await params;
  try {
    return iconResponse(await selectUserIconValue(getDb(), id), new URL(request.url).searchParams.get("v"));
  } catch (error) {
    // DB に届かないとき。中身は返さずログにだけ残し、ブラウザには「今は出せない」と返す（覚えさせない）
    logError(error, "アイコンを DB から読めなかった");
    return new Response(null, { status: 503, headers: { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" } });
  }
}
