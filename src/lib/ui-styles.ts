// ログイン・入力フォーム・検索フォームの見た目。あるある神経衰弱（aruaru-game）と同じ。
// 見た目を変えるときはここだけ直す。画面には色や影を直接書かへん。

// 複数の部品で共通の部分。色や形を変えるときはここから直す。
const BUTTON_BASE = "cursor-pointer text-white shadow-md hover:shadow-none";
const BUBBLE_BASE =
  "pointer-events-none absolute -top-10 right-0 z-10 whitespace-nowrap rounded-lg px-3 py-1 text-xs after:absolute after:-bottom-[7px] after:right-6 after:size-3 after:rotate-45 after:content-['']";
const SELECT_BASE =
  "min-h-11 text-xs text-green-900 hover:bg-green-100 hover:text-green-900";

export const UI_STYLES = {
  // Google ログインのボタン（白い丸ボタン・影つき・ホバーでオレンジ枠）
  googleLoginButton:
    "h-8 gap-1 rounded-full border border-input bg-white px-3 font-semibold text-gray-400 drop-shadow-md hover:border-orange-500 hover:bg-white hover:drop-shadow-none",
  // 検索フォームの入力欄（選択中は枠より薄い色の輪・ピンクの枠・深緑の太字）
  searchInput:
    "h-8 w-full rounded-md border-pink-300 focus-visible:border-pink-300 focus-visible:ring-pink-200 pl-2 text-green-900 font-bold shadow-none placeholder:text-xs placeholder:font-normal placeholder:text-gray-400",
  // 投稿フォームのボタン（入力欄の枠と同じオレンジ）。ホバー前は影つき＋少し薄い、ホバー後は影なし＋濃い
  primaryButton:
    `${BUTTON_BASE} bg-orange-400 hover:bg-orange-600`,
  // YouTube へ遷移するボタン（YouTube の赤＋白ロゴ＋外部リンクアイコン。素材は templates/assets/youtube-brand。余白もここに含む）
  youtubeButton:
    `${BUTTON_BASE} min-h-11 gap-0 bg-[#ff4d4d] pl-0 pr-2 hover:bg-[#ff0000]`,
  // ヘッダーの検索ボタン（ピンク）。ホバーの動きは primaryButton と同じ
  headerButton:
    `${BUTTON_BASE} bg-pink-400 hover:bg-pink-600`,
  // 検索ボタン
  searchButton: "h-8 px-3",
  // 入力フォームの入力欄（選択中は枠より薄い色の輪・オレンジの太枠・深緑の太字・影なし）
  textInput:
    "rounded-md border-2 border-orange-300 focus-visible:border-orange-300 focus-visible:ring-orange-200 text-sm font-bold text-green-900 shadow-none placeholder:font-normal placeholder:text-gray-400",
  // 画面の区切り枠（どちらか一方を選ぶ2択のまとまりを囲む）
  sectionBox: "space-y-4 rounded-lg border border-orange-300 p-4",
  // もう一方のセクションで入力が済んだとき、操作できなくして薄く見せる
  sectionDisabled: "pointer-events-none opacity-40",
  // 入力欄の名前（オレンジの小さい文字）
  formLabel: "block text-xs font-bold text-orange-600",
  // 入力欄の文字数表示（グレー・入力欄の右下に重ねる）
  counter: "pointer-events-none absolute bottom-2 right-3 text-xs text-gray-400",
  // 吹き出し（入力欄の右上に、手前のボタンに被って出す。下向きのしっぽ付き）
  bubble: `${BUBBLE_BASE} bg-orange-300 font-light text-green-900 after:bg-orange-300`,
  // 入力エラーの吹き出し（bubble と同じ形で、色だけ赤系）
  bubbleError: `${BUBBLE_BASE} bg-red-100 font-bold text-red-700 after:bg-red-100`,
  // 未入力の必須項目のラベルのハイライト（黄色の背景）
  missing: "rounded bg-yellow-200 px-1",
  // 必須マーク（赤）
  requiredMark: "ml-1 text-xs font-bold text-destructive",
  // 部門ボタン（選択式のボタン。選択済みは深緑背景・太字白文字）
  selectButton: `${SELECT_BASE} px-4 aria-pressed:bg-green-900 aria-pressed:font-bold aria-pressed:text-white aria-pressed:hover:bg-green-700 aria-pressed:hover:text-white`,
  // 推しポイントのチェックボックス（選択済みは部門ボタンと同じ見た目）
  selectCheckbox: `flex cursor-pointer items-center gap-2 rounded-lg border px-3 ${SELECT_BASE} has-[:not(:checked)]:hover:bg-green-100 has-[:checked]:bg-green-900 has-[:checked]:hover:bg-green-700 has-[:checked]:font-bold has-[:checked]:text-white`,
  // チェックボックス本体
  checkbox: "size-4 accent-green-900",
  // 入力欄の横の補足文（オレンジの小さい文字）
  hintText: "text-sm font-light text-orange-600",
  // 送信ボタン
  submitButton: "rounded-lg font-semibold",
} as const;
