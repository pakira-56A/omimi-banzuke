"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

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
