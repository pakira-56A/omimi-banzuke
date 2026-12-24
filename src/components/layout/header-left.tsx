"use client";

import Image from "next/image";
import Link from "next/link";
import { GoogleLoginButton } from "@/components/layout/google-login-button";
import { useMockAuth } from "@/components/layout/mock-auth";
import { APP_NAME } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// あるある神経衰弱と同じ：ログイン済みならロゴ（イラストとアプリ名を縦に）、未ログインなら Google ログインボタン
export function HeaderLeft() {
  const { loggedIn } = useMockAuth();
  if (!loggedIn) return <GoogleLoginButton />;
  return (
    <Link href="/" aria-label={APP_NAME} className={UI_STYLES.headerLogo}>
      <Image src="/logo-illust.png" alt={APP_NAME} width={240} height={233} className={UI_STYLES.headerLogoImage} priority />
      <span className="hidden text-xs md:inline">{APP_NAME}</span>
    </Link>
  );
}
