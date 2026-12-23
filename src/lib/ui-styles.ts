// ログイン・入力フォーム・検索フォームの見た目。あるある神経衰弱（aruaru-game）と同じ。
// 見た目を変えるときはここだけ直す。画面には色や影を直接書かへん。

export const UI_STYLES = {
  // Google ログインのボタン（白い丸ボタン・影つき・ホバーでオレンジ枠）
  googleLoginButton:
    "h-8 gap-1 rounded-full border border-input bg-white px-3 font-semibold text-gray-400 drop-shadow-md hover:border-orange-500 hover:bg-white hover:drop-shadow-none",
  // 検索フォームの入力欄（ピンクの枠・オレンジの太字）
  searchInput:
    "h-8 w-full rounded-md border-pink-300 pl-2 text-orange-500 font-bold shadow-md placeholder:text-xs placeholder:font-normal placeholder:text-gray-400",
  // 検索ボタン（ピンク・ホバーで薄く＋オレンジ枠）
  searchButton:
    "h-8 border bg-pink-300 px-3 shadow-md hover:border-orange-500 hover:bg-pink-200",
  // 入力フォームの入力欄（水色の太枠・オレンジの太字）
  textInput:
    "rounded-md border-2 border-sky-300 text-sm font-bold text-orange-500 placeholder:font-light placeholder:text-gray-300",
  // 入力欄の名前（水色の小さい文字）
  formLabel: "block text-xs text-sky-600",
  // 入力欄の文字数表示（緑）
  counter: "text-xs text-green-500",
  // 送信ボタン（水色・ホバーでオレンジ・影つき）
  submitButton:
    "rounded-lg bg-sky-600 font-semibold text-white drop-shadow-lg hover:bg-orange-500 hover:drop-shadow-none",
} as const;
