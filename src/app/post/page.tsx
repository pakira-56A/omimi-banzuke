import type { Metadata } from "next";
import { PostForm } from "@/components/post/post-form";
import { LIMITS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = {
  title: "曲を投稿する",
};

export default function PostPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-6">
      <div className="space-y-1 text-center">
        <h1 className="text-xl font-bold">曲を投稿する</h1>
        <p className={UI_STYLES.hintText}>
          再生回数が{LIMITS.maxViewCount / 10_000}万回以下の曲だけ投稿できるよ（有名曲やなく、まだ知られてへん曲を見つける場所やから）。
        </p>
      </div>
      <PostForm />
    </main>
  );
}
