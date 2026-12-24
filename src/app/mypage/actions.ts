"use server";

import { DrizzleQueryError } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getDb } from "@/db/client";
import { updateUserProfile } from "@/db/users";
import { AuthError, requireUser } from "@/lib/auth/guards";
import { PROFILE_ERRORS } from "@/lib/constants";
import { checkProfile } from "@/lib/profile/check-profile";

type SaveProfileResult = { status: "done" } | { status: "error"; message: string };

// ⚙️ で変えた名前とアイコンを保存する。保存する行はログイン中の本人の行だけ（ID は画面から受け取らない）。
// icon は、変えたときだけ送る（縮めた画像の data URL）
export async function saveProfileAction(input: { name: string; icon?: string }): Promise<SaveProfileResult> {
  try {
    const db = getDb();
    const user = await requireUser(db);
    const checked = checkProfile(input);
    if (!checked.ok) return { status: "error", message: checked.message };

    await updateUserProfile(db, user.id, checked.profile);
  } catch (error) {
    if (error instanceof AuthError) return { status: "error", message: PROFILE_ERRORS.loginRequired };
    // DB のエラー文には保存しようとした名前と画像が丸ごと入るので、元の原因だけをログに残す
    console.error(error instanceof DrizzleQueryError ? error.cause : error);
    return { status: "error", message: PROFILE_ERRORS.failed };
  }
  // 名前とアイコンは一覧や曲のページにも出るので、全部の画面を取り直す
  revalidatePath("/", "layout");
  return { status: "done" };
}
