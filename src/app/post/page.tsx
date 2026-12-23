import type { Metadata } from "next";
import { PostForm } from "@/components/post/post-form";

export const metadata: Metadata = {
  title: "曲を投稿する",
};

export default function PostPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-6">
      <h1 className="text-center text-xl font-bold">曲を投稿する</h1>
      <PostForm />
    </main>
  );
}
