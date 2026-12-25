import { connection } from "next/server";

import { getDb } from "@/db/client";
import { selectUserIconValue } from "@/db/users";
import { iconResponse } from "@/lib/user-icon";

// マイページで保存したアイコンの画像を返す受け口。一覧や曲のページには、この URL だけを渡す（画像そのものは渡さない）。
// アイコンは未ログインの人にも見せている物なので、ログインは確かめない
export async function GET(request: Request, { params }: RouteContext<"/api/users/[id]/icon">) {
  await connection();
  const { id } = await params;
  return iconResponse(await selectUserIconValue(getDb(), id), new URL(request.url).searchParams.get("v"));
}
