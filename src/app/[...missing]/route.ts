import { notFound, redirect } from "next/navigation";
import { isPagePath, noticePath } from "@/lib/notice";

// どのページにも当てはまらない URL。画面の URL なら、404 の画面は出さず、ホームへ移して理由をお知らせする。
// 無いファイルの URL（/foo.png、/.well-known/… など）は、ホームへ移さず普通の 404 を返す。
// page.tsx でなく route.ts にしているのは、URL を見てから返事の番号（307 か 404）を決めるため
// （page.tsx だと、先に共通の枠を 200 で返してしまい、番号を変えられない）
export async function GET(_request: Request, { params }: RouteContext<"/[...missing]">) {
  const { missing } = await params;
  if (!isPagePath(missing)) notFound();
  redirect(noticePath("page"));
}
