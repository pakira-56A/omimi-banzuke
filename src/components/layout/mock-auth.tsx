"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type MouseEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { LOGIN_REQUIRED_MESSAGE, MOCK_LOGIN_USER } from "@/lib/constants";

// ログインは未実装。モックでは、ログインボタンを押すとログイン済み、ログアウトで未ログインに切り替わるだけ
type MockAuth = { loggedIn: boolean; login: () => void; logout: () => void };

const MockAuthContext = createContext<MockAuth>({ loggedIn: false, login: () => {}, logout: () => {} });

export function MockAuthProvider({ children }: { children: ReactNode }) {
  const [loggedIn, setLoggedIn] = useState(false);
  return (
    <MockAuthContext.Provider value={{ loggedIn, login: () => setLoggedIn(true), logout: () => setLoggedIn(false) }}>
      {children}
    </MockAuthContext.Provider>
  );
}

export function useMockAuth() {
  return useContext(MockAuthContext);
}

// ログインの確かめはここ1か所。ログインが要るリンク・ボタンの onClick に渡す。
// あるある神経衰弱と同じ：未ログインなら止めて「Googleログインが必要だよ〜！」を出し、ホームへ戻す
export function useRequireLogin() {
  const { loggedIn } = useMockAuth();
  const router = useRouter();
  return (event: MouseEvent) => {
    if (loggedIn) return;
    event.preventDefault();
    toast.error(LOGIN_REQUIRED_MESSAGE);
    router.push("/");
  };
}

// 投稿者がログイン中の本人かどうか（未ログインなら誰の投稿でも false）
export function useIsOwner(postedBy: string) {
  const { loggedIn } = useMockAuth();
  return loggedIn && postedBy === MOCK_LOGIN_USER;
}

// ログイン中の本人の投稿にだけ出す（編集・削除）
export function OwnerGate({ postedBy, children }: { postedBy: string; children: ReactNode }) {
  return useIsOwner(postedBy) ? children : null;
}
