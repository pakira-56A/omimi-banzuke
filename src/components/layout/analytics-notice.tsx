"use client";

import Link from "next/link";

import { useAnalyticsChoice } from "@/components/layout/analytics-choice-provider";
import { Button } from "@/components/ui/button";
import { shouldShowAnalyticsNotice } from "@/lib/analytics-choice";
import { ANALYTICS_NOTICE, LEGAL } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// ログイン中の人に1回だけ出す、アクセス解析のお知らせ。答えるまでは、画面の上の普通の流れの中に出したままにする
export function AnalyticsNotice() {
  const { choice, saving, save } = useAnalyticsChoice();
  if (!shouldShowAnalyticsNotice(choice)) return null;

  return (
    <aside aria-label={ANALYTICS_NOTICE.label} className={UI_STYLES.analyticsNotice}>
      <div className={UI_STYLES.analyticsNoticeInner}>
        <div className="space-y-1">
          <p className="font-bold">{ANALYTICS_NOTICE.question}</p>
          <p>
            {ANALYTICS_NOTICE.note}
            <Link href={LEGAL.privacy.href} className={UI_STYLES.ownPageLink}>{LEGAL.privacy.label}</Link>
            {ANALYTICS_NOTICE.noteAfterLink}
          </p>
        </div>
        {/* 断る側も、同じ大きさ・同じ見た目にする */}
        <div className={UI_STYLES.analyticsNoticeButtons}>
          {ANALYTICS_NOTICE.choices.map(({ allowed, label }) => (
            <Button key={label} variant="outline" className={UI_STYLES.analyticsNoticeButton} disabled={saving} onClick={() => save(allowed)}>
              {label}
            </Button>
          ))}
        </div>
      </div>
    </aside>
  );
}
