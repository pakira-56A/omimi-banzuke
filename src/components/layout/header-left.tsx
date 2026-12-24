"use client";

import Image from "next/image";
import Link from "next/link";
import { GoogleLoginButton } from "@/components/layout/google-login-button";
import { useLoginState } from "@/components/layout/login-state";
import { APP_NAME } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// あるある神経衰弱と同じ：ログイン済みならロゴ（イラストとアプリ名を縦に）、未ログインなら Google ログインボタン
export function HeaderLeft() {
  const { loading, loggedIn } = useLoginState();
  // 確かめ終わるまでは何も出さない（ログイン済みの人に、一瞬ログインボタンを見せない）
  if (loading) return null;
  if (!loggedIn) return <GoogleLoginButton />;
  return (
    <Link href="/" aria-label={APP_NAME} className={UI_STYLES.headerLogo}>
      <Image src="/logo-illust.png" alt="" width={240} height={233} className={UI_STYLES.headerLogoImage} priority />
      <span className={UI_STYLES.headerLogoText}>{APP_NAME}</span>
    </Link>
  );
}
