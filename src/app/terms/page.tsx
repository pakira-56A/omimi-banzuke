import type { Metadata } from "next";
import Link from "next/link";

import { ExternalLink, LegalList, LegalPage, LegalSection } from "@/components/legal/legal-parts";
import { APP_NAME, LEGAL } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

export const metadata: Metadata = { title: `${LEGAL.terms.label} | ${APP_NAME}` };

export default function TermsPage() {
  return (
    <LegalPage title={LEGAL.terms.label}>
      <p>この利用規約は、「{APP_NAME}」（以下「このアプリ」）を使うときの約束です。</p>
      <p>このアプリを使った時点で、この利用規約と<Link href={LEGAL.privacy.href} className={UI_STYLES.ownPageLink}>{LEGAL.privacy.label}</Link>に同意したものとします。</p>

      <LegalSection title="1. YouTube の利用規約">
        <p>このアプリは、YouTube API サービスを使っています。</p>
        <p>このアプリを使う人は、<ExternalLink href="https://www.youtube.com/t/terms">YouTube の利用規約</ExternalLink>にも同意したものとします。</p>
      </LegalSection>

      <LegalSection title="2. ログイン">
        <p>投稿やお気に入りには、Google アカウントでのログインが必要です。</p>
        <p>自分の Google アカウントは、自分で管理してください。</p>
      </LegalSection>

      <LegalSection title="3. 投稿">
        <LegalList
          items={[
            "投稿した内容は、ログインしていない人も含めて、だれでも見られます。",
            "投稿に添えた文章の権利は、投稿した人のものです。運営者は、このアプリでの表示と紹介に必要な範囲で、その文章を無料で使えるものとします。",
            "動画・曲名・サムネイルの権利は、それぞれの権利者のものです。",
          ]}
        />
      </LegalSection>

      <LegalSection title="4. してはいけないこと">
        <LegalList
          items={[
            "法律や、YouTube・Google の規約に反すること",
            "他の人の権利を侵害すること、他の人を傷つける内容や個人情報を書くこと",
            "他の人になりすますこと",
            "宣伝だけを目的にした投稿や、機械を使った大量の投稿・アクセスをすること",
            "このアプリの運営や、他の人の利用をじゃますること",
          ]}
        />
        <p>運営者は、これらに当たると判断した投稿を消したり、その人の利用を止めたりすることがあります。</p>
      </LegalSection>

      <LegalSection title="5. 変更・停止と責任">
        <LegalList
          items={[
            "このアプリは個人が無料で運営しています。予告なく内容を変えたり、止めたりすることがあります。",
            "YouTube 側の都合で、動画が見られなくなることがあります。",
            "このアプリを使って生じた損害について、運営者は、故意または重大な過失がある場合や、法律で免れないと決まっている場合を除いて、責任を負いません。",
          ]}
        />
      </LegalSection>

      <LegalSection title="6. この規約の変更">
        <p>この規約を変えたときは、このページに載せて、最終更新日を書き換えます。</p>
        <p>大きな変更は、このアプリの中でもお知らせします。</p>
      </LegalSection>

      <LegalSection title="7. 問い合わせ先">
        <p><ExternalLink href={LEGAL.contact.href}>{LEGAL.contact.label}</ExternalLink>から連絡してください。</p>
      </LegalSection>
    </LegalPage>
  );
}
