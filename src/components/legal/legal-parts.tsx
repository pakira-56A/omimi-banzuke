import type { ReactNode } from "react";

import { LEGAL } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 利用規約とプライバシーポリシーで共通の枠。文面は各画面（src/app/terms・src/app/privacy）に書く
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className={UI_STYLES.pageMain}>
      <h1 className={UI_STYLES.pageTitleCenter}>{title}</h1>
      <article className="space-y-6 rounded-xl bg-white p-4 text-sm leading-relaxed sm:p-6">
        {children}
        <p>最終更新日：{LEGAL.updatedAt}</p>
      </article>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-bold text-green-900">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({ items }: { items: readonly ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={UI_STYLES.ownPageLink}>
      {children}
    </a>
  );
}

export function ContactSection({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <LegalSection title={title}>
      {children}
      <p><ExternalLink href={LEGAL.contact.href}>{LEGAL.contact.label}</ExternalLink>から連絡してください。</p>
    </LegalSection>
  );
}
