import { hitokotoFontSize, userNameLine } from "@/lib/share-image-text";

// ひとこと全文。かたまりは真ん中、文字は左揃え
export function HitokotoText({ text }: { text: string }) {
  return (
    <div
      style={{
        display: "flex",
        maxWidth: 1000,
        textAlign: "left",
        textWrap: "balance",
        wordBreak: "break-word",
        fontSize: hitokotoFontSize(text),
      }}
    >
      {text}
    </div>
  );
}

// 「<ユーザー名>が／中毒中の曲はこれ！？」の2行。真ん中・中央寄せ
export function UserShareText({ name }: { name: string }) {
  const { text, fontSize } = userNameLine(name);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", fontSize }}>{text}</div>
      <div style={{ display: "flex", fontSize: 88 }}>中毒中の曲はこれ！？</div>
    </div>
  );
}
