// 動画の長さの列（songs.duration_seconds）が空の投稿に、YouTube から長さを取って入れる（1回きりの穴埋め）。
// 使い方: node --env-file=.env.local scripts/backfill-durations.mjs
// 何度流してもよい（空の行だけを見る）。長さが決まっていない動画・消えた動画は空のまま残す。
import { neon } from "@neondatabase/serverless";

const { DATABASE_URL, YOUTUBE_API_KEY } = process.env;
if (!DATABASE_URL || !YOUTUBE_API_KEY) {
  console.error("DATABASE_URL と YOUTUBE_API_KEY が要ります（.env.local）");
  process.exit(1);
}

// YouTube の長さの書き方（PT1H2M3S など）を秒にする。読めない・0 は null（src/lib/youtube-api.ts の parseDuration と同じ読み方）
function toSeconds(value = "") {
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(value);
  if (!match) return null;
  const [days, hours, minutes, seconds] = match.slice(1).map((part) => Number(part ?? 0));
  return ((days * 24 + hours) * 60 + minutes) * 60 + seconds || null;
}

const sql = neon(DATABASE_URL);
const rows = await sql`select youtube_video_id as id from songs where duration_seconds is null`;
let filled = 0;

// videos.list は1回50本まで
for (let start = 0; start < rows.length; start += 50) {
  const ids = rows.slice(start, start + 50).map((row) => row.id);
  const params = new URLSearchParams({ part: "contentDetails", id: ids.join(",") });
  const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, { headers: { "X-goog-api-key": YOUTUBE_API_KEY } });
  if (!response.ok) {
    console.error(`YouTube が ${response.status} を返したので止めます（入れた分はそのまま残ります）`);
    process.exit(1);
  }
  for (const item of (await response.json()).items ?? []) {
    const seconds = toSeconds(item.contentDetails?.duration);
    if (seconds === null) continue;
    await sql`update songs set duration_seconds = ${seconds} where youtube_video_id = ${item.id} and duration_seconds is null`;
    filled += 1;
  }
}

console.log(`空だった投稿 ${rows.length} 件のうち、${filled} 件に長さを入れました`);
