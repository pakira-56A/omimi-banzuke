import { CategoryPicker } from "@/components/post/category-picker";
import { OshiCheckboxes } from "@/components/post/oshi-checkboxes";
import { RequiredMark } from "@/components/post/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS, type CategoryId, type OshiPointId } from "@/lib/constants";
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

// 部門・推しポイント・推し文の入力欄（投稿画面と編集画面で共通）
export function PostFields({ category, onCategoryChange, oshiPoints, onOshiPointsChange, comment, onCommentChange }: Props) {
  return (
      <section className={UI_STYLES.sectionBox}>
        <div className="space-y-1">
          <p className={UI_STYLES.formLabel}>
            <span className={cn(!category && UI_STYLES.missing)}>
              これを聞くと何が出る？
            </span>
            <RequiredMark />
          </p>
          <CategoryPicker value={category} onChange={onCategoryChange} />
        </div>
        <div className="space-y-1">
          <p className={UI_STYLES.formLabel}>
            <span className={cn(oshiPoints.length === 0 && UI_STYLES.missing)}>
              これのどこ推し？
            </span>
            <RequiredMark />
          </p>
          <OshiCheckboxes value={oshiPoints} onChange={onOshiPointsChange} />
        </div>
        <div className="space-y-1">
          <label htmlFor="comment" className={UI_STYLES.formLabel}>
            推し文
          </label>
          <div className="relative">
            <Textarea
              id="comment"
              value={comment}
              placeholder="なんでリピートしちゃうのか...一言で！"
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
