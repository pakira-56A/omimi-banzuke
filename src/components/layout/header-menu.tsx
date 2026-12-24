"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLoginState } from "@/components/layout/login-state";
import { HEADER, LOGOUT_LABEL, MENU_LINKS } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// あるある神経衰弱と同じ：オレンジの縦3点アイコン（影つき、ホバーで影が消える）→ 白い角丸のドロップダウン
export function HeaderMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { logout } = useLoginState();

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={HEADER.menuLabel}
        data-tip-below
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={UI_STYLES.headerMenuButton}
      >
        <svg viewBox="0 0 512 512" width="25" height="25" fill="currentColor" aria-hidden="true">
          <circle cx="256" cy="55.091" r="55.091" />
          <circle cx="256" cy="256" r="55.091" />
          <circle cx="256" cy="456.909" r="55.091" />
        </svg>
      </button>
      {open ? (
        <ul className={UI_STYLES.headerMenuList}>
          {MENU_LINKS.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} className={`block ${UI_STYLES.headerMenuItem}`}>
                {label}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => { logout(); setOpen(false); }}
              className={UI_STYLES.headerMenuLogout}
            >
              {LOGOUT_LABEL}
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
