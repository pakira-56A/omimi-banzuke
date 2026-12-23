import { RankingBoard } from "@/components/ranking/ranking-board";
import { APP_CATCHPHRASE, APP_DESCRIPTION, APP_NAME } from "@/lib/constants";
import { getSongs } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
      <section className="space-y-2">
        <h1 className={UI_STYLES.pageTitle}>{APP_NAME}</h1>
        <p className="font-bold text-orange-600 [word-break:auto-phrase]">{APP_CATCHPHRASE}</p>
        <p className={UI_STYLES.pageText}>
          {APP_DESCRIPTION.map((sentence) => (
            <span key={sentence} className="block">
              {sentence}
            </span>
          ))}
        </p>
      </section>
      <RankingBoard songs={getSongs()} />
    </main>
  );
}
