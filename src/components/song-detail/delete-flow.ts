// 削除ボタンの判断（画面の部品から切り離して、テストできる形にした物）

// 消している間は、確認モーダルを閉じさせない。
// サーバーへ送った削除は取り消せないので、「やめる」・×・Esc・外側のタップで閉じると、やめたつもりで消える
export function dialogOpenWhile(deleting: boolean, requested: boolean): boolean {
  return deleting || requested;
}

// 消した曲を、再生の小窓の並びから外す。返すのは、今の曲（消した曲が今の曲なら次の曲）を先頭にした新しい並び。
// 並びに入っていなければ null（小窓は触らない）、ほかに曲が無ければ空
export function queueWithout<T extends { id: string }>(queue: T[], index: number, songId: string): T[] | null {
  if (!queue.some((song) => song.id === songId)) return null;
  return [...queue.slice(index), ...queue.slice(0, index)].filter((song) => song.id !== songId);
}
