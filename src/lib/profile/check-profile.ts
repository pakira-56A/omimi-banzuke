import { LIMITS, PROFILE_ERRORS } from "@/lib/constants";
import { ICON_DATA_PREFIX } from "@/lib/user-icon";

type CheckedProfile = { name: string; iconUrl?: string };
type CheckResult = { ok: true; profile: CheckedProfile } | { ok: false; message: string };

// 名前から除く、見えない文字（制御文字と、文字の向きを変える・幅が無いなどの書式文字）。絵文字をつなぐ U+200D だけは残す
const INVISIBLE_CHARACTERS = /(?!\u200D)[\p{Cc}\p{Cf}]/gu;
const VISIBLE_CHARACTER = /[\p{L}\p{N}\p{P}\p{S}]/u;

// 保存する前に、サーバー側で入力を確かめる。ブラウザを通さず直接送られることもあるので、型も信じない。
// icon が無ければ「アイコンは変えない」
export function checkProfile(input: unknown): CheckResult {
  const { name: rawName, icon } = (input ?? {}) as { name?: unknown; icon?: unknown };

  const name = typeof rawName === "string" ? rawName.replace(INVISIBLE_CHARACTERS, "").trim() : "";
  if (!VISIBLE_CHARACTER.test(name)) return { ok: false, message: PROFILE_ERRORS.nameEmpty };
  // 長さは文字（符号位置）で数える。絵文字を2文字に数えない
  if (Array.from(name).length > LIMITS.userNameMaxLength) return { ok: false, message: PROFILE_ERRORS.nameTooLong };

  if (icon === undefined) return { ok: true, profile: { name } };
  if (!isIconDataUrl(icon)) return { ok: false, message: PROFILE_ERRORS.iconInvalid };
  return { ok: true, profile: { name, iconUrl: icon } };
}

// ブラウザで縮めたアイコン（shrink-icon.ts が作る、決まった大きさの JPEG）だけを通す。SVG やほかの種類は断る
function isIconDataUrl(value: unknown): value is string {
  if (typeof value !== "string" || !value.startsWith(ICON_DATA_PREFIX)) return false;
  const base64 = value.slice(ICON_DATA_PREFIX.length);
  if (base64.length > Math.ceil(LIMITS.iconMaxBytes / 3) * 4) return false;

  const bytes = Buffer.from(base64, "base64");
  // Buffer は base64 でない文字を読み飛ばすので、書き戻して同じになるかで確かめる
  if (bytes.toString("base64") !== base64) return false;
  const size = readJpegSize(bytes);
  return size?.width === LIMITS.iconSizePx && size.height === LIMITS.iconSizePx;
}

// JPEG の中身から縦横を読む。JPEG の形でなければ undefined
function readJpegSize(bytes: Buffer) {
  const endsWithEoi = bytes.length > 4 && bytes.readUInt16BE(bytes.length - 2) === 0xffd9;
  if (!endsWithEoi || bytes.readUInt16BE(0) !== 0xffd8) return undefined;

  // 「印（2バイト）＋長さ（2バイト）＋中身」の欄が続く。縦横の入った欄（SOF0〜2）まで順にたどる
  let at = 2;
  while (at + 9 <= bytes.length) {
    const marker = bytes.readUInt16BE(at);
    if (marker >= 0xffc0 && marker <= 0xffc2) return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
    if (marker < 0xffc3 || marker === 0xffda) return undefined; // 画像の本体まで来ても無い、または形が崩れている
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  return undefined;
}
