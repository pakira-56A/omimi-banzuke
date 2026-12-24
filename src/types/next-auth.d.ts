import type { DefaultSession } from "next-auth";

// セッションに、自分の DB の users.id を足す
declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"];
  }
}
