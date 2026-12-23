"use client";

import Link from "next/link";
import { GoogleLoginButton } from "@/components/layout/google-login-button";
import { useMockAuth } from "@/components/layout/mock-auth";
import { APP_NAME } from "@/lib/constants";

// あるある神経衰弱と同じ：ログイン済みならロゴ（アイコンとアプリ名を縦に）、未ログインなら Google ログインボタン
export function HeaderLeft() {
  const { loggedIn } = useMockAuth();
  if (!loggedIn) return <GoogleLoginButton />;
  return (
    <Link href="/" aria-label={APP_NAME} className="flex shrink-0 flex-col items-center font-bold text-pink-500 drop-shadow-md hover:text-orange-500 hover:drop-shadow-none">
      <span className="text-2xl leading-none">👂</span>
      <span className="hidden text-xs md:inline">{APP_NAME}</span>
    </Link>
  );
}
