"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { UI_STYLES } from "@/lib/ui-styles";

type Tip = { text: string; x: number; y: number; below: boolean };

// 文字のないボタン・リンク（aria-label だけ付いている物）にホバー／フォーカスしたとき、
// 上に吹き出しで機能名を出す。アプリ全体に1つだけ置き、各ボタンには手を入れない。
// 文字のあるリンクでも、data-tip を付けた物（投稿カードの曲名まわり）は、その文を吹き出しに出す。
// 吹き出しは画面に固定して描くので、overflow-hidden の親に切られない
function findIconOnlyTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  // 押す前から吹き出しを出している所（data-no-tip）では、重ねて出さない
  if (node.closest("[data-no-tip]")) return null;
  const tipped = node.closest<HTMLElement>("[data-tip]");
  if (tipped) return tipped;
  const el = node.closest<HTMLElement>("button[aria-label], a[aria-label]");
  if (!el || el.textContent?.trim()) return null;
  return el;
}

export function IconTooltip() {
  const [tip, setTip] = useState<Tip | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  // 吹き出しが画面の左右からはみ出す幅（正なら左へ、負なら右へ寄せる）
  const [shift, setShift] = useState(0);

  // 描いたあとに幅を測り、画面の端から 4px より外へ出る分だけ内へ寄せる（見出しの行の右端のボタンで、名前入りの長い吹き出しが切れるため）
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!tip || !box) return;
    const width = box.offsetWidth;
    const margin = 4;
    const over = tip.x + width / 2 - (document.documentElement.clientWidth - margin);
    const under = margin - (tip.x - width / 2);
    setShift(over > 0 ? over : under > 0 ? -under : 0);
  }, [tip]);

  useEffect(() => {
    const showFor = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      // data-tip-below が付いたボタン（虫眼鏡）は、吹き出しを下に出す。
      // 値が "mobile" のボタン（小窓の「前へ」「次へ」）は、スマホの幅のときだけ下に出す
      // （スマホではすぐ上に YouTube のプレーヤーがあり、上に出すと重なるため）
      const mode = el.getAttribute("data-tip-below");
      const below = mode !== null && (mode !== "mobile" || !window.matchMedia("(min-width: 640px)").matches);
      const next = { text: el.getAttribute("data-tip") ?? el.getAttribute("aria-label") ?? "", x: rect.left + rect.width / 2, y: below ? rect.bottom : rect.top, below };
      // 変わっていなければ描き直さない（吹き出し自身が画面に増えたことにも、下の見張りが反応するため）
      setTip((tip) => (tip && tip.text === next.text && tip.x === next.x && tip.y === next.y ? tip : next));
    };
    // 吹き出しを出している間だけ、画面の変化を見張る。
    // 押して機能名が変わったとき（お気に入りに追加 → 外す）と、並べ替えでボタンが動いたときは取り直し、ボタンが消えたら吹き出しも消す
    let target: HTMLElement | null = null;
    const observer = new MutationObserver(() => {
      if (target?.isConnected) showFor(target);
      else hide();
    });
    const hide = () => {
      target = null;
      observer.disconnect();
      setTip(null);
    };
    const show = (event: Event) => {
      const el = findIconOnlyTarget(event.target);
      if (!el) return;
      target = el;
      observer.disconnect();
      observer.observe(document.body, { subtree: true, childList: true, attributeFilter: ["aria-label"] });
      showFor(el);
    };
    document.addEventListener("pointerover", show);
    document.addEventListener("focusin", show);
    document.addEventListener("pointerout", hide);
    document.addEventListener("focusout", hide);
    document.addEventListener("pointerdown", hide);
    window.addEventListener("scroll", hide, true);
    return () => {
      observer.disconnect();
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
      ref={boxRef}
      role="presentation"
      className={tip.below ? UI_STYLES.iconTooltipBelow : UI_STYLES.iconTooltip}
      style={{ left: tip.x, top: tip.y, "--tip-shift": `${shift}px` } as CSSProperties}
    >
      {tip.text}
    </div>
  );
}
