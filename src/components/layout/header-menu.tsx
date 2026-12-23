"use client";

import { useEffect, useRef, useState } from "react";
import { useMockAuth } from "@/components/layout/mock-auth";
import { HEADER, LOGOUT_LABEL, MENU_ITEMS } from "@/lib/constants";

// あるある神経衰弱と同じ：オレンジの縦3点アイコン（影つき、ホバーで影が消える）→ 白い角丸のドロップダウン
export function HeaderMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { logout } = useMockAuth();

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
        className="flex size-8 items-center justify-center drop-shadow-md hover:drop-shadow-none"
      >
        <svg viewBox="0 0 512 512" width="25" height="25" fill="#ff6e00" aria-hidden="true">
          <circle cx="256" cy="55.091" r="55.091" />
          <circle cx="256" cy="256" r="55.091" />
          <circle cx="256" cy="456.909" r="55.091" />
        </svg>
      </button>
      {open ? (
        <ul className="absolute right-0 top-full z-10 mt-6 w-[210px] rounded-xl bg-white p-2 shadow-lg">
          {/* 行き先の画面は未実装。モックでは項目だけ置く */}
          {MENU_ITEMS.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={item === LOGOUT_LABEL ? () => { logout(); setOpen(false); } : undefined}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm font-bold hover:bg-yellow-50 ${
                  item === LOGOUT_LABEL ? "text-gray-400" : "text-orange-500 hover:text-red-500"
                }`}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
