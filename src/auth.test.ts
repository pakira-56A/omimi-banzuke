import { beforeEach, expect, it, vi } from "vitest";

import { updateUserProfile } from "@/db/users";
import { createTestDb } from "@/db/test-db";
import { jpegDataUrl } from "@/lib/profile/test-jpeg";

const mocks = vi.hoisted(() => ({ nextAuth: vi.fn(), getDb: vi.fn() }));
vi.mock("next-auth", () => ({ default: mocks.nextAuth }));
vi.mock("next-auth/providers/google", () => ({ default: vi.fn() }));
vi.mock("@/db/client", () => ({ getDb: mocks.getDb }));

beforeEach(() => {
  mocks.nextAuth.mockReturnValue({});
});

it("アイコンを変えた人がもう一度ログインしても、クッキーに画像を入れない", async () => {
  const db = await createTestDb();
  mocks.getDb.mockReturnValue(db);
  await import("./auth");
  const { jwt } = mocks.nextAuth.mock.calls[0][0].callbacks;
  const login = () =>
    jwt({ token: {}, account: { provider: "google" }, profile: { sub: "sub-1", name: "元の名前", picture: "https://example.com/a.png" } });

  const first = await login();
  await updateUserProfile(db, first.userId, { name: "新しい名前", iconUrl: jpegDataUrl() });

  expect(await login()).toEqual({ sub: "sub-1", userId: first.userId });
});
