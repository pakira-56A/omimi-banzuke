"use client";

import { useEffect, useState } from "react";
import { UI_STYLES } from "@/lib/ui-styles";

type Tip = { text: string; x: number; y: number; below: boolean };

// 文字のないボタン・リンク（aria-label だけ付いている物）にホバー／フォーカスしたとき、
// 上に吹き出しで機能名を出す。アプリ全体に1つだけ置き、各ボタンには手を入れない。
// 吹き出しは画面に固定して描くので、overflow-hidden の親に切られない
function findIconOnlyTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  const el = node.closest<HTMLElement>("button[aria-label], a[aria-label]");
  if (!el || el.textContent?.trim()) return null;
  return el;
}

export function IconTooltip() {
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    const show = (event: Event) => {
      const el = findIconOnlyTarget(event.target);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // data-tip-below が付いたボタン（虫眼鏡）だけ、吹き出しを下に出す
      const below = el.hasAttribute("data-tip-below");
      setTip({
        text: el.getAttribute("aria-label") ?? "",
        x: rect.left + rect.width / 2,
        y: below ? rect.bottom : rect.top,
        below,
      });
    };
    const hide = () => setTip(null);
    document.addEventListener("pointerover", show);
    document.addEventListener("focusin", show);
    document.addEventListener("pointerout", hide);
    document.addEventListener("focusout", hide);
    document.addEventListener("pointerdown", hide);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("pointerover", show);
      document.removeEventListener("focusin", show);
      document.removeEventListener("pointerout", hide);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("pointerdown", hide);
      window.removeEventListener("scroll", hide, true);
    };
  }, []);

  if (!tip) return null;
  return (
    <div
      role="presentation"
      className={tip.below ? UI_STYLES.iconTooltipBelow : UI_STYLES.iconTooltip}
      style={{ left: tip.x, top: tip.y }}
    >
      {tip.text}
    </div>
  );
}
