import { useId } from "react";
import { LeafIcon } from "@phosphor-icons/react/ssr";
import type { CategoryId } from "@/lib/constants";

const ICON_CLASS = "inline-block size-[1.25em] shrink-0 align-[-0.25em]";

// 部門のアイコン。塗りつぶしで、色は字と同じ（currentColor）。
// ドーパミン＝脳が弾ける爆発、セロトニン＝おだやかな葉っぱ、微笑み＝目を細めて、ほっぺのある笑顔
export function CategoryIcon({ id }: { id: CategoryId }) {
  if (id === "serotonin") return <LeafIcon aria-hidden="true" weight="fill" className={ICON_CLASS} />;
  if (id === "laugh") return <SmileIcon />;
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={ICON_CLASS}>
      {/* 爆発の形は Phosphor に無いので自作。とげの長さを不ぞろいにする */}
      <path d="M12.8 0.7L14.4 6.3L18.6 4.7L17.4 9L23 10.1L18.1 13.3L20 17.4L15.8 16.9L15.9 22.6L11.9 18.2L8.3 21.1L7.9 16.7L2.5 17.5L5.9 13.1L2.3 10.3L6.6 8.9L4.8 3.4L10.1 6.1z" />
    </svg>
  );
}

// 微笑みの形も Phosphor に無いので自作。目・口・ほっぺは mask でくり抜く（同じ画面に何個も出るので、mask の id は useId で分ける）
function SmileIcon() {
  const maskId = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={ICON_CLASS}>
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <g fill="none" stroke="black" strokeWidth="1.8" strokeLinecap="round">
          <path d="M6.3 10.6Q8.2 8 10.1 10.6M13.9 10.6Q15.8 8 17.7 10.6" />
          <path d="M9 15.2Q12 18 15 15.2" />
          <g fill="black" stroke="none">
            <circle cx="5.9" cy="13.9" r="1.3" />
            <circle cx="18.1" cy="13.9" r="1.3" />
          </g>
        </g>
      </mask>
      <circle cx="12" cy="12" r="10.5" mask={`url(#${maskId})`} />
    </svg>
  );
}
