import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { getDb } from "@/db/client";
import { findOrCreateUser } from "@/lib/auth/users";
import { DEFAULT_USER_NAME } from "@/lib/constants";

// Google ログイン（Auth.js）。セッションは署名つきのクッキー（JWT）に持ち、DB にセッションの表は作らない。
// 鍵は環境変数から自動で読む（AUTH_SECRET・AUTH_GOOGLE_ID・AUTH_GOOGLE_SECRET。.env.example を見る）。
// Google から戻る先は /api/auth/callback/google（Google Cloud に登録したパス。変えない）
export const { handlers, auth } = NextAuth({
  // メールアドレスは使わないので、もらわない（openid＝本人の番号、profile＝アイコン。名前は受け取っても保存しない）
  providers: [Google({ authorization: { params: { scope: "openid profile" } } })],
  session: { strategy: "jwt" },
  // ログインに失敗したら、Auth.js の英語のエラー画面でなくホームへ戻す（メッセージは login-state.tsx が出す）
  pages: { error: "/" },
  callbacks: {
    // account と profile が入るのはログインした瞬間だけ。そこで users に登録（2回目以降は同じ行）して、自分の DB の ID をクッキーに入れる
    async jwt({ token, account, profile }) {
      if (!account) return token;
      // ログインの瞬間なのに Google の番号が無ければ、ログインさせない（Google の登録名が入ったままのクッキーを作らない）
      if (account.provider !== "google" || !profile?.sub) throw new Error("Google の本人の番号（sub）が取れませんでした");
      const user = await findOrCreateUser(getDb(), {
        googleSub: profile.sub,
        // Google の登録名（本名のことがある）は保存しない。本人がニックネームを決めるまでは仮の名前
        name: DEFAULT_USER_NAME,
        iconUrl: typeof profile.picture === "string" ? profile.picture : null,
      });
      return { sub: profile.sub, userId: user.id, name: user.name, picture: user.iconUrl };
    },
    session({ session, token }) {
      if (typeof token.userId === "string") session.user.id = token.userId;
      return session;
    },
  },
});
