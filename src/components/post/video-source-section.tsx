import type { ReactNode } from "react";
import { MissingHighlight } from "@/components/post/missing-highlight";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

// 動画の選び方（探す／URL）の枠。もう一方で選び終えたら locked で操作できなくする
export function VideoSourceSection({
  heading,
  hasVideo,
  locked,
  children,
}: {
  heading: string;
  hasVideo: boolean;
  locked: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(UI_STYLES.sectionBox, "min-[600px]:min-w-0 min-[600px]:flex-1", locked && UI_STYLES.sectionDisabled)}
      inert={locked}
    >
      <h2 className="text-lg font-bold">
        <MissingHighlight missing={!hasVideo}>{heading}</MissingHighlight>
      </h2>
      {children}
    </section>
  );
}
