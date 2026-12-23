// モックの投稿者名 → ユーザーID の対応表。本実装では DB のユーザーの ID（推測されにくい文字列）に差し替える。
// URL にはこの ID を使うので、名前を変えても /users/<ID> は変わらない
const MOCK_USER_IDS: Record<string, string> = {
  こたつ番長: "u_k4tz8q2m",
  ねぐせ三号: "u_n9gs3x7c",
  みかん係長: "u_m2kn5w8r",
  押し入れの主: "u_o7sh1y4d",
  深夜の麦茶: "u_s5mg6b3t",
  豆腐の角: "u_t8fk9p2e",
};

export function getUserIdByName(name: string): string | undefined {
  return MOCK_USER_IDS[name];
}

export function getUserNameById(id: string): string | undefined {
  return Object.entries(MOCK_USER_IDS).find(([, userId]) => userId === id)?.[0];
}

export function getUserIds(): string[] {
  return Object.values(MOCK_USER_IDS);
}
