import type { ReactNode } from "react";
import { CategoryPicker } from "@/components/post/category-picker";
import { MissingHighlight } from "@/components/post/missing-highlight";
import { OshiCheckboxes } from "@/components/post/oshi-checkboxes";
import { RequiredMark } from "@/components/post/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS, POST_FORM, type CategoryId, type OshiPointId } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  category: CategoryId | null;
  onCategoryChange: (value: CategoryId | null) => void;
  oshiPoints: OshiPointId[];
  onOshiPointsChange: (value: OshiPointId[]) => void;
  comment: string;
  onCommentChange: (value: string) => void;
};

// 必須項目の名前（未入力ならハイライト）と入力欄のまとまり
function RequiredField({ label, missing, children }: { label: string; missing: boolean; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <p className={UI_STYLES.formLabel}>
        <MissingHighlight missing={missing}>{label}</MissingHighlight>
        <RequiredMark />
      </p>
      {children}
    </div>
  );
}

// 部門・中毒ポイント・推し文の入力欄（投稿画面と編集画面で共通）
export function PostFields({ category, onCategoryChange, oshiPoints, onOshiPointsChange, comment, onCommentChange }: Props) {
  return (
    <section className={UI_STYLES.sectionBox}>
      <RequiredField label={POST_FORM.categoryLabel} missing={!category}>
        <CategoryPicker value={category} onChange={onCategoryChange} />
      </RequiredField>
      <RequiredField label={POST_FORM.oshiLabel} missing={oshiPoints.length === 0}>
        <OshiCheckboxes value={oshiPoints} onChange={onOshiPointsChange} />
      </RequiredField>
      <div className="space-y-1">
        <label htmlFor="comment" className={UI_STYLES.formLabel}>
          {POST_FORM.commentLabel}
        </label>
        <div className="relative">
          <Textarea
            id="comment"
            value={comment}
            placeholder={POST_FORM.commentPlaceholder}
            maxLength={LIMITS.oshiCommentMaxLength}
            onChange={(event) => onCommentChange(event.target.value)}
            className={cn(UI_STYLES.textInput, "min-h-[4.5rem] pb-7")}
          />
          <p className={cn(UI_STYLES.counter, "tabular-nums")}>
            {comment.length} / {LIMITS.oshiCommentMaxLength}
          </p>
        </div>
      </div>
    </section>
  );
}
