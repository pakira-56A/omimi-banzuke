import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SONG_DETAIL } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 通報セクション（モックなのでボタンは動かない）
export function ReportSection() {
  return (
    <section className={UI_STYLES.reportBox}>
      <p className={UI_STYLES.reportText}>{SONG_DETAIL.reportLead}</p>
      <Button type="button" variant="outline" className={UI_STYLES.reportButton}>
        <Flag className={UI_STYLES.detailActionIcon} aria-hidden />
        {SONG_DETAIL.reportButton}
      </Button>
    </section>
  );
}
