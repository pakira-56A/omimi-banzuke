import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JUST_LOGGED_IN_STORAGE } from "@/lib/constants";
import { clearJustLoggedIn, markJustLoggedIn, takeJustLoggedIn } from "@/lib/just-logged-in";

describe("ログイン直後の印", () => {
  // テストは node で動くので、置き場（sessionStorage）だけを Map で差し替える
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      sessionStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("印が無ければ false", () => {
    expect(takeJustLoggedIn()).toBe(false);
  });

  it("印を置くと1回だけ true で、受け取ると消える", () => {
    markJustLoggedIn();
    expect(takeJustLoggedIn()).toBe(true);
    expect(takeJustLoggedIn()).toBe(false);
    expect(window.sessionStorage.getItem(JUST_LOGGED_IN_STORAGE.key)).toBeNull();
  });

  it("ログインできなかったときに消すと false", () => {
    markJustLoggedIn();
    clearJustLoggedIn();
    expect(takeJustLoggedIn()).toBe(false);
  });

  it("知らない値は印として扱わず、捨てる", () => {
    window.sessionStorage.setItem(JUST_LOGGED_IN_STORAGE.key, "yes");
    expect(takeJustLoggedIn()).toBe(false);
    expect(window.sessionStorage.getItem(JUST_LOGGED_IN_STORAGE.key)).toBeNull();
  });
});
