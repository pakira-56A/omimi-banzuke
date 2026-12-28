import { describe, expect, it } from "vitest";

import { LIMITS, PROFILE_ERRORS } from "@/lib/constants";

import { checkProfile } from "./check-profile";
import { jpegDataUrl } from "./test-jpeg";

const base64 = (type: string, content: string | Buffer) => `data:${type};base64,${Buffer.from(content).toString("base64")}`;
const PNG_HEAD = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("名前の検査", () => {
  it.each([
    ["ちょうど上限", "あ".repeat(15), "あ".repeat(15)],
    ["前後の空白は外す", " 　こたつ ", "こたつ"],
    ["改行などの制御文字は外す", "こた\n\u0000つ", "こたつ"],
    ["絵文字だけ", "🎧", "🎧"],
    ["絵文字は1つを1文字に数える（上限いっぱい）", "🎧".repeat(LIMITS.userNameMaxLength), "🎧".repeat(LIMITS.userNameMaxLength)],
    ["文字の向きを変える文字・幅の無い文字は外す", "こ\u202eた\u200b\ufeffつ", "こたつ"],
    ["絵文字をつなぐ文字（U+200D）は残す", "👩\u200d💻", "👩\u200d💻"],
  ])("%s は通す", (_, name, expected) => {
    expect(checkProfile({ name })).toEqual({ ok: true, profile: { name: expected } });
  });

  it.each([
    ["空", "", PROFILE_ERRORS.nameEmpty],
    ["見えない文字だけ", "\u200b\u200d", PROFILE_ERRORS.nameEmpty],
    ["文字でない値", 123, PROFILE_ERRORS.nameEmpty],
    ["上限超え", "あ".repeat(LIMITS.userNameMaxLength + 1), PROFILE_ERRORS.nameTooLong],
    ["上限超え（絵文字）", "🎧".repeat(LIMITS.userNameMaxLength + 1), PROFILE_ERRORS.nameTooLong],
  ])("%s は断る", (_, name, message) => {
    expect(checkProfile({ name })).toEqual({ ok: false, message });
  });
});

describe("アイコンの検査", () => {
  it("決まった大きさの JPEG は通す", () => {
    const icon = jpegDataUrl();
    expect(checkProfile({ name: "こたつ", icon })).toEqual({ ok: true, profile: { name: "こたつ", iconUrl: icon } });
  });

  it.each([
    ["SVG", base64("image/svg+xml", "<svg xmlns='http://www.w3.org/2000/svg'/>")],
    ["JPEG と名乗る SVG", base64("image/jpeg", "<svg xmlns='http://www.w3.org/2000/svg'/>")],
    ["JPEG と名乗る PNG", base64("image/jpeg", PNG_HEAD)],
    ["途中で終わる JPEG", base64("image/jpeg", Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00]))],
    ["縦横が違う JPEG", jpegDataUrl({ width: 4000, height: 4000 })],
    ["重すぎる JPEG", jpegDataUrl({ padding: LIMITS.iconMaxBytes })],
    ["外部の URL", "https://example.com/a.jpg"],
    ["後ろに余分な文字", `${jpegDataUrl()}" onload="x`],
    ["空文字", ""],
    ["文字でない値", { a: 1 }],
    ["null", null],
  ])("%s は断る", (_, icon) => {
    expect(checkProfile({ name: "こたつ", icon })).toEqual({ ok: false, message: PROFILE_ERRORS.iconInvalid });
  });
});
