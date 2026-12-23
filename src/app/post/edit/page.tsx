import type { Metadata } from "next";
import { Suspense } from "react";
import { PostEditForm } from "@/components/post/post-edit-form";
import { POST_EDIT } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = {
  title: POST_EDIT.title,
};

export default function PostEditPage() {
  return (
    <main className={UI_STYLES.editPage}>
      <div className={UI_STYLES.detailInner}>
        <Suspense>
          <PostEditForm />
        </Suspense>
      </div>
    </main>
  );
}
