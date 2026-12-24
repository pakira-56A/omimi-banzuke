import { redirect } from "next/navigation";
import { noticePath } from "@/lib/notice";

// どのページにも当てはまらない URL。404 の画面は出さず、ホームへ移して理由をお知らせする
export default function MissingPage() {
  redirect(noticePath("page"));
}
