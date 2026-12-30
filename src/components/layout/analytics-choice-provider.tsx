"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { getAnalyticsAllowedAction, saveAnalyticsAllowedAction } from "@/app/privacy/actions";
import { useLoginState } from "@/components/layout/login-state";
import { toAnalyticsChoice, type AnalyticsAnswer, type AnalyticsChoice } from "@/lib/analytics-choice";
import { ANALYTICS_NOTICE, POST_ERRORS } from "@/lib/constants";

type AnalyticsChoiceState = { choice: AnalyticsChoice; saving: boolean; save: (allowed: boolean) => Promise<void> };

const AnalyticsChoiceContext = createContext<AnalyticsChoiceState | null>(null);

const FAILED = { status: "error", message: POST_ERRORS.failed } as const;

// アクセス解析のお知らせへの答え。お知らせの帯とプライバシーポリシーの欄が同じ値を見るように、読むのも保存するのもここ1か所
export function AnalyticsChoiceProvider({ children }: { children: ReactNode }) {
  const { loading, userId } = useLoginState();
  const [answer, setAnswer] = useState<AnalyticsAnswer | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let stale = false;
    getAnalyticsAllowedAction(userId).catch(() => FAILED).then((result) => {
      if (!stale) setAnswer({ userId, result });
    });
    return () => {
      stale = true;
    };
  }, [userId]);

  const save = async (allowed: boolean) => {
    if (!userId || saving) return;
    setSaving(true);
    const result = await saveAnalyticsAllowedAction(userId, allowed).catch(() => FAILED);
    setSaving(false);
    if (result.status === "error") {
      toast.error(result.message);
      return;
    }
    // 保存している間に別のアカウントに変わっていたら、その人の答えを上書きしない
    setAnswer((current) => (current?.userId === userId ? { userId, result: { status: "ok", allowed } } : current));
    toast.success(allowed ? ANALYTICS_NOTICE.savedAllowed : ANALYTICS_NOTICE.savedRefused);
  };

  return <AnalyticsChoiceContext value={{ choice: toAnalyticsChoice({ loading, userId }, answer), saving, save }}>{children}</AnalyticsChoiceContext>;
}

export function useAnalyticsChoice(): AnalyticsChoiceState {
  const state = use(AnalyticsChoiceContext);
  if (!state) throw new Error("AnalyticsChoiceProvider の外では使えません");
  return state;
}
