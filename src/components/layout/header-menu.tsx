"use client";

import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MENU_ITEMS } from "@/lib/constants";

export function HeaderMenu() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="メニュー" />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>メニュー</SheetTitle>
        </SheetHeader>
        {/* 行き先の画面は未実装。モックでは項目だけ置く */}
        <ul className="px-2">
          {MENU_ITEMS.map((item) => (
            <li key={item}>
              <Button variant="ghost" size="lg" className="w-full justify-start">
                {item}
              </Button>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
