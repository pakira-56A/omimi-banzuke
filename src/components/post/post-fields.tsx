import { ChatCircleDotsIcon } from "@phosphor-icons/react/ssr";
import type { KeyboardEvent, ReactNode } from "react";
import { CharCounter } from "@/components/common/char-counter";
import { ChoiceOption } from "@/components/common/choice-option";
import { CategoryPicker } from "@/components/post/category-picker";
import { MissingHighlight } from "@/components/post/missing-highlight";
import { OshiCheckboxes } from "@/components/post/oshi-checkboxes";
import { RequiredMark } from "@/components/post/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_FONTS, LIMITS, POST_FORM, type CategoryId, type OshiPointId } from "@/lib/constants";
import { cleanHitokotoInput } from "@/lib/hitokoto";
import { UI_STYLES } from "@/lib/ui-styles";
import { cn } from "@/lib/utils";

type Props = {
  category: CategoryId | null;
  onCategoryChange: (value: CategoryId | null) => void;
  oshiPoints: OshiPointId[];
  onOshiPointsChange: (value: OshiPointId[]) => void;
  comment: string;
  onCommentChange: (value: string) => void;
  sensitive: boolean;
  onSensitiveChange: (value: boolean) => void;
};

type RequiredFieldProps = {
  label: string;
  missing: boolean;
  // 入力欄の id。渡すと、名前を押したときにその欄へ移る
  htmlFor?: string;
  // 名前に足す見た目（部門の書体など）
  labelClassName?: string;
  children: ReactNode;
};

// 必須項目の名前（未入力ならハイライト）と入力欄のまとまり
function RequiredField({ label, missing, htmlFor, labelClassName, children }: RequiredFieldProps) {
  const Label = htmlFor ? "label" : "p";
  return (
    <div className="space-y-1">
      <Label htmlFor={htmlFor} className={cn(UI_STYLES.formLabel, labelClassName)}>
        <MissingHighlight missing={missing}>{label}</MissingHighlight>
        <RequiredMark />
      </Label>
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

// センシティブの印・部門・中毒ポイント・ひとことの入力欄（投稿画面と編集画面で共通）
export function PostFields({ category, onCategoryChange, oshiPoints, onOshiPointsChange, comment, onCommentChange, sensitive, onSensitiveChange }: Props) {
  // 選んだ部門の書体。部門を選ぶ前は、元の書体のまま
  const categoryFont = category ? CATEGORY_FONTS[category].className : undefined;
  return (
    <section className={UI_STYLES.sectionBox}>
      {/* 任意の印。必須マークは付けず、名前の右に「yes」のチェックを置く */}
      <div role="group" aria-labelledby="sensitive-label" className={UI_STYLES.checkField}>
        <p id="sensitive-label" className={UI_STYLES.formLabel}>{POST_FORM.sensitiveLabel}</p>
        <ChoiceOption type="checkbox" checked={sensitive} onChange={onSensitiveChange}>
          {POST_FORM.sensitiveYes}
        </ChoiceOption>
      </div>
      <RequiredField label={POST_FORM.categoryLabel} missing={!category}>
        <CategoryPicker value={category} onChange={onCategoryChange} />
      </RequiredField>
      <RequiredField label={POST_FORM.oshiLabel} missing={oshiPoints.length === 0} labelClassName={categoryFont}>
        <div className={categoryFont}>
          <OshiCheckboxes value={oshiPoints} onChange={onOshiPointsChange} />
        </div>
      </RequiredField>
      <RequiredField label={POST_FORM.commentLabel} missing={comment === ""} htmlFor="comment" labelClassName={categoryFont}>
        <CharCounter
          count={comment.length}
          max={LIMITS.oshiCommentMaxLength}
          multilineText={comment}
          leadingIcon={<ChatCircleDotsIcon aria-hidden className={UI_STYLES.commentInputIcon} />}
        >
          <Textarea
            id="comment"
            value={comment}
            onKeyDown={blockBreakAndSpace}
            onChange={(event) => {
              // 変換中に書き換えると変換が壊れるので、確定（onCompositionEnd）してからそろえる
              const composing = (event.nativeEvent as InputEvent).isComposing;
              onCommentChange(composing ? event.target.value : tidyField(event.target));
            }}
            onCompositionEnd={(event) => onCommentChange(tidyField(event.currentTarget))}
            className={cn(UI_STYLES.textInput, UI_STYLES.commentInputIndent)}
          />
        </CharCounter>
      </RequiredField>
    </section>
  );
}
