// 削除ボタンの判断（画面の部品から切り離して、テストできる形にした物）

// 消している間は、確認モーダルを閉じさせない。
// サーバーへ送った削除は取り消せないので、「やめる」・×・Esc・外側のタップで閉じると、やめたつもりで消える
export function dialogOpenWhile(deleting: boolean, requested: boolean): boolean {
  return deleting || requested;
}
