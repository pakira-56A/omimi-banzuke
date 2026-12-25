import type { KeyboardEvent, ReactNode } from "react";
import { CharCounter } from "@/components/common/char-counter";
import { CategoryPicker } from "@/components/post/category-picker";
import { MissingHighlight } from "@/components/post/missing-highlight";
import { OshiCheckboxes } from "@/components/post/oshi-checkboxes";
import { RequiredMark } from "@/components/post/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_FONTS, LIMITS, POST_FORM, type CategoryId, type OshiPointId } from "@/lib/constants";
import { cleanHitokotoInput } from "@/lib/hitokoto";
import { UI_STYLES } from "@/lib/ui-styles";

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

// Enter と空白を打たせない。日本語の変換に使う Enter・スペース（変換中と、Safari の確定の keyCode 229）は通す
function blockBreakAndSpace(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.nativeEvent.isComposing || event.keyCode === 229) return;
  if (event.key === "Enter" || event.key === " ") event.preventDefault();
}

// 欄の文から改行と空白を取り除き、上限の文字数に収める。React に書き換えさせるとカーソルが末尾へ飛ぶので、ここで欄を直してカーソルを戻す
function tidyField(field: HTMLTextAreaElement): string {
  const { text, caret } = cleanHitokotoInput(field.value, field.selectionEnd);
  if (text !== field.value) {
    field.value = text;
    field.setSelectionRange(caret, caret);
  }
  return text;
}

// 部門・中毒ポイント・ひとことの入力欄（投稿画面と編集画面で共通）
export function PostFields({ category, onCategoryChange, oshiPoints, onOshiPointsChange, comment, onCommentChange }: Props) {
  return (
    <section className={UI_STYLES.sectionBox}>
      <RequiredField label={POST_FORM.categoryLabel} missing={!category}>
        <CategoryPicker value={category} onChange={onCategoryChange} />
      </RequiredField>
      <div className={category ? CATEGORY_FONTS[category].className : undefined}>
        <RequiredField label={POST_FORM.oshiLabel} missing={oshiPoints.length === 0}>
          <OshiCheckboxes value={oshiPoints} onChange={onOshiPointsChange} />
        </RequiredField>
      </div>
      <div className="space-y-1">
        <label htmlFor="comment" className={UI_STYLES.formLabel}>
          {POST_FORM.commentLabel}
        </label>
        <CharCounter count={comment.length} max={LIMITS.oshiCommentMaxLength} multilineText={comment}>
          <Textarea
            id="comment"
            value={comment}
            placeholder={POST_FORM.commentPlaceholder}
            onKeyDown={blockBreakAndSpace}
            onChange={(event) => {
              // 変換中に書き換えると変換が壊れるので、確定（onCompositionEnd）してからそろえる
              const composing = (event.nativeEvent as InputEvent).isComposing;
              onCommentChange(composing ? event.target.value : tidyField(event.target));
            }}
            onCompositionEnd={(event) => onCommentChange(tidyField(event.currentTarget))}
            className={UI_STYLES.textInput}
          />
        </CharCounter>
      </div>
    </section>
  );
}
