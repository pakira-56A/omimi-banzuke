import type { ReactNode } from "react";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 未入力の必須項目の名前を黄色でハイライトする
export function MissingHighlight({ missing, children }: { missing: boolean; children: ReactNode }) {
  return <span className={cn(missing && UI_STYLES.missing)}>{children}</span>;
}
