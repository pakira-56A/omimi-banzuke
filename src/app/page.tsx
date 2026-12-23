import { RankingBoard } from "@/components/ranking/ranking-board";
import { APP_CATCHPHRASE, APP_INTRO, APP_NAME } from "@/lib/constants";
import { getSongs } from "@/lib/dummy-songs";
import { UI_STYLES } from "@/lib/ui-styles";

export default function Home() {
  return (
    <main className={UI_STYLES.pageMain}>
      <section className="space-y-2 text-center">
        <h1 className={UI_STYLES.pageTitle}>{APP_NAME}</h1>
        <p className={UI_STYLES.catchphrase}>{APP_CATCHPHRASE}</p>
        <p className={UI_STYLES.pageText}>
          {APP_INTRO[0]}
          <br />
          {APP_INTRO[1]}
        </p>
      </section>
      <RankingBoard songs={getSongs()} />
    </main>
  );
}
