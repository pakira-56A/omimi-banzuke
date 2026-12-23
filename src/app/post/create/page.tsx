import type { Metadata } from "next";
import { PostForm } from "@/components/post/post-form";
import { LIMITS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = {
  title: "曲を投稿する",
};

export default function PostPage() {
  return (
    <main className="w-full flex-1 bg-amber-100">
      <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-6">
        <div className="space-y-1 text-center">
          <h1 className="font-display text-xl">曲を投稿する</h1>
          <p className={UI_STYLES.hintText}>
            再生回数
            <strong className="font-bold">
              {LIMITS.maxViewCount / 10_000}万回以下しか投稿できないよ！
            </strong>
            <br className="sm:hidden" />
            マイナー曲を布教しよう💃
          </p>
        </div>
        <PostForm />
      </div>
    </main>
  );
}
