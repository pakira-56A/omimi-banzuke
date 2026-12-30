import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { getDb } from "@/db/client";
import { findOrCreateUser, initialUserName } from "@/lib/auth/users";

// Google ログイン（Auth.js）。セッションは署名つきのクッキー（JWT）に持ち、DB にセッションの表は作らない。
// 鍵は環境変数から自動で読む（AUTH_SECRET・AUTH_GOOGLE_ID・AUTH_GOOGLE_SECRET。.env.example を見る）。
// Google から戻る先は /api/auth/callback/google（Google Cloud に登録したパス。変えない）
export const { handlers, auth } = NextAuth({
  // メールアドレスは使わないので、もらわない（openid＝本人の番号、profile＝名前とアイコン）
  providers: [Google({ authorization: { params: { scope: "openid profile" } } })],
  session: { strategy: "jwt" },
  // ログインに失敗したら、Auth.js の英語の画面でなくホームへ戻す（メッセージは login-state.tsx が出す）。
  // Google の画面で取り消したときなどは error でなく signIn のほうへ戻されるので、両方に書く
  pages: { signIn: "/", error: "/" },
  callbacks: {
    // account と profile が入るのはログインした瞬間だけ。そこで users に登録（2回目以降は同じ行）して、自分の DB の ID をクッキーに入れる
    async jwt({ token, account, profile }) {
      if (!account) return token;
      // ログインの瞬間なのに Google の番号が無ければ、ログインさせない（自分の DB の ID が無いクッキーを作らない）
      if (account.provider !== "google" || !profile?.sub) throw new Error("Google の本人の番号（sub）が取れませんでした");
      const user = await findOrCreateUser(getDb(), {
        googleSub: profile.sub,
        name: initialUserName(profile.name),
        iconUrl: typeof profile.picture === "string" ? profile.picture : null,
      });
      // 名前とアイコンは入れない（画面には DB の値を出す。アイコンは画像そのもののことがあり、クッキーが重くなる）
      return { sub: profile.sub, userId: user.id };
    },
    session({ session, token }) {
      if (typeof token.userId === "string") session.user.id = token.userId;
      return session;
    },
  },
});
