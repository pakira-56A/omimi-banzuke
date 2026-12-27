import type { Metadata } from "next";

import { ContactSection, ExternalLink, LegalList, LegalPage, LegalSection } from "@/components/legal/legal-parts";
import { APP_NAME, INITIAL_USER_NAME_MAX_LENGTH, LEGAL } from "@/lib/constants";

export const metadata: Metadata = { title: `${LEGAL.privacy.label} | ${APP_NAME}` };

// 集める情報を変えたら（src/auth.ts の scope・src/db/schema.ts の列）、ここの文面も直す
export default function PrivacyPage() {
  return (
    <LegalPage title={LEGAL.privacy.label}>
      <p>「{APP_NAME}」（以下「このアプリ」）が、どんな情報を集めて、何に使い、どう消すかを書いています。</p>

      <LegalSection title="1. 集める情報">
        <p>Google でログインしたときに、Google から次の情報を受け取って保存します。</p>
        <LegalList
          items={[
            "Google アカウントの識別番号",
            `Google アカウントの名前（${INITIAL_USER_NAME_MAX_LENGTH}文字を超える分は切ります）`,
            "Google アカウントのアイコン画像の URL",
          ]}
        />
        <p>あわせて、初めてログインした日時を記録します。</p>
        <p>マイページで名前やアイコンを変えたときは、変えた名前と、選んだ画像を小さく縮めたものを、元の名前・アイコンと置き換えて保存します。元の画像は受け取りません。</p>
        <p>ログインでは、メールアドレスとパスワードは受け取りません。</p>
        <p>投稿やお気に入りをしたときは、次の情報を保存します。</p>
        <LegalList
          items={[
            "投稿した動画、選んだ部門と中毒ポイント、添えた文章、投稿した日時",
            "お気に入りにした曲と、その日時",
          ]}
        />
        <p>検索・動画の確認・お気に入り・投稿の編集と削除・プロフィールの保存をしたときは、使った回数を記録します。</p>
        <p>通報はログインしている人だけができます。投稿を通報したときは、どの投稿への通報かと、アカウントの ID を運営だけが持つ鍵で変換した値、通報した回数を記録します。アカウントの ID そのものは通報の記録に保存しません。変換した値だけを見ても、元のアカウントは分かりません。値は投稿ごとに違うので、同じ人の通報だとも分かりません。IP アドレスは通報では使いません。</p>
        <p>お問い合わせフォームから連絡をもらったときは、書いてもらった内容と、返信先のメールアドレスを受け取ります。</p>
      </LegalSection>

      <LegalSection title="2. 使い道">
        <LegalList
          items={[
            "識別番号：同じ人のログインだと見分けるため（ほかの利用者には見せません）",
            "名前・アイコン：投稿した人として画面に出すため",
            "投稿：一覧や曲のページに出すため（ログインしていない人にも見えます）",
            "お気に入り：自分のお気に入り一覧と、お気に入りの数の集計に使うため",
            "使った回数：使いすぎを防ぐため（1日・1分あたりの上限を超えていないかを確かめます）",
            "通報の記録：同じアカウントからの通報を1件と数えるためと、通報がたまった投稿を隠すため",
            "お問い合わせの内容・返信先：返事をするためと、本人からの依頼だと確かめるため",
            "日時：新着順に並べるためと、不具合や不正な利用を調べるため",
          ]}
        />
        <p>集めた情報を、広告に使ったり、売ったりしません。</p>
      </LegalSection>

      <LegalSection title="3. クッキー">
        <p>ログインの手続きと、ログインした状態を保つために、クッキーをブラウザに保存します。</p>
        <p>このアプリ自身は、広告やアクセス解析のためのクッキーを使いません。</p>
      </LegalSection>

      <LegalSection title="4. YouTube と Google">
        <p>このアプリは、YouTube API サービスを使っています。</p>
        <p>サムネイル・動画・アイコン画像を表示すると、ブラウザから YouTube や Google に、IP アドレスなどの情報が送られます。</p>
        <p>動画を再生すると、YouTube がクッキーを保存・利用したり、広告を出したりすることがあります。</p>
        <p>YouTube と Google での情報の扱いは、<ExternalLink href="https://policies.google.com/privacy">Google のプライバシーポリシー</ExternalLink>を見てください。</p>
      </LegalSection>

      <LegalSection title="5. 情報を預ける会社">
        <p>このアプリは、次の会社のサービスを使って動いていて、情報は海外のサーバーに保存されることがあります。</p>
        <LegalList
          items={[
            "Vercel：アプリの公開（IP アドレスなどの接続の記録を扱います）",
            "Neon：ログイン・投稿・お気に入り・通報の情報の保存",
            "Google：お問い合わせの受け付けと保存（Google フォーム）",
          ]}
        />
        <p>これらの会社と、法律にもとづいて求められた場合を除いて、公開していない情報をほかの人や会社に渡しません。</p>
      </LegalSection>

      <LegalSection title="6. 情報の消し方">
        <p>登録した情報・投稿・お気に入りを消したいときは、下の問い合わせ先に連絡してください。</p>
        <p>本人からの依頼だと確かめたうえで、依頼を受けた日から7日以内に消します。</p>
        <p>通報の記録は、通報で隠れた投稿を運営が元に戻すか消したときに、一緒に消します。</p>
        <p>投稿した人が、まだ隠れていない自分の投稿を消したときも、その投稿への通報の記録は一緒に消えます。</p>
        <p>通報で隠れた投稿は、投稿した人には消せません。消したいときは、下の問い合わせ先に連絡してください。</p>
        <p>通報の回数を数える記録は、次の1分の区切りでだれかが通報したときに消えます。</p>
        <p>投稿の編集と削除・プロフィールの保存の回数を数える記録は、1分の区切りが変わったあとに、本人が同じ種類の操作をしたときに消えます。</p>
        <p>Google アカウントとこのアプリのつながりは、<ExternalLink href="https://security.google.com/settings/security/permissions">Google のセキュリティ設定のページ</ExternalLink>から、いつでも切れます。</p>
        <p>つながりを切っただけでは、このアプリに保存した情報は消えません。消したいときは、あわせて連絡してください。</p>
      </LegalSection>

      <LegalSection title="7. この文面の変更">
        <p>この文面を変えたときは、このページに載せて、最終更新日を書き換えます。</p>
        <p>情報の使い道を増やすときは、使い始める前にお知らせして、あらためて同意をもらいます。</p>
      </LegalSection>

      <ContactSection title="8. 問い合わせ先">
        <p>情報の扱いについての質問・苦情・消してほしいという依頼を受け付けています。</p>
      </ContactSection>
    </LegalPage>
  );
}
