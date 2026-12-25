import { FlowerLotusIcon, MaskHappyIcon } from "@phosphor-icons/react/ssr";
import type { CategoryId } from "@/lib/constants";

const ICON_CLASS = "inline-block size-[1.25em] shrink-0 align-[-0.25em]";

// 部門のアイコン。塗りつぶしで、色は字と同じ（currentColor）。
// ドーパミン＝脳が弾ける爆発、セロトニン＝おだやかな蓮の花、笑い＝笑っているお面
export function CategoryIcon({ id }: { id: CategoryId }) {
  if (id === "serotonin") return <FlowerLotusIcon aria-hidden="true" weight="fill" className={ICON_CLASS} />;
  if (id === "laugh") return <MaskHappyIcon aria-hidden="true" weight="fill" className={ICON_CLASS} />;
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={ICON_CLASS}>
      {/* 爆発の形は Phosphor に無いので自作。とげの長さを不ぞろいにする */}
      <path d="M12.8 0.7L14.4 6.3L18.6 4.7L17.4 9L23 10.1L18.1 13.3L20 17.4L15.8 16.9L15.9 22.6L11.9 18.2L8.3 21.1L7.9 16.7L2.5 17.5L5.9 13.1L2.3 10.3L6.6 8.9L4.8 3.4L10.1 6.1z" />
    </svg>
  );
}
