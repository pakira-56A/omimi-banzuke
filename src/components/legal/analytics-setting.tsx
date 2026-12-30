"use client";

import { useAnalyticsChoice } from "@/components/layout/analytics-choice-provider";
import { Button } from "@/components/ui/button";
import { ANALYTICS_NOTICE, ANALYTICS_SETTING } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// プライバシーポリシーの中の、アクセス解析のお知らせへの答えをあとから変える欄
export function AnalyticsSetting() {
  const { choice, saving, save } = useAnalyticsChoice();
  if (choice.status !== "ready") return <p>{ANALYTICS_SETTING[choice.status]}</p>;

  return (
    <div role="group" aria-label={ANALYTICS_SETTING.label} className="flex flex-wrap items-center gap-2">
      <p>{choice.allowed === null ? ANALYTICS_SETTING.unanswered : ANALYTICS_SETTING.current}</p>
      {ANALYTICS_NOTICE.choices.map(({ allowed, label }) => (
        <Button
          key={label}
          variant="outline"
          className={UI_STYLES.selectButton}
          aria-pressed={choice.allowed === allowed}
          disabled={saving}
          onClick={() => choice.allowed !== allowed && save(allowed)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
