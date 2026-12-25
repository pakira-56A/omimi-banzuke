import { describe, expect, it } from "vitest";

import { dialogOpenWhile } from "./delete-flow";

describe("dialogOpenWhile", () => {
  it("消している間は、閉じようとしても開いたまま", () => {
    expect(dialogOpenWhile(true, false)).toBe(true);
  });

  it("消していなければ、言われたとおりに開け閉めする", () => {
    expect(dialogOpenWhile(false, false)).toBe(false);
    expect(dialogOpenWhile(false, true)).toBe(true);
  });
});
