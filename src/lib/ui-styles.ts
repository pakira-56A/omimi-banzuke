// ログイン・入力フォーム・検索フォームの見た目。あるある神経衰弱（aruaru-game）と同じ。
// 見た目を変えるときはここだけ直す。画面には色や影を直接書かへん。

// 複数の部品で共通の部分。色や形を変えるときはここから直す。
const BUTTON_BASE = "cursor-pointer text-white shadow-md hover:shadow-none";
// オレンジのボタンの大きさ（高さ・左右の余白・太字）。どの画面でも「絞り込んで再生する」と同じにそろえる
const ORANGE_BUTTON_SIZE = "h-10 px-5 font-bold sm:h-12 sm:px-7 sm:text-base";
const BUBBLE_BASE =
  "pointer-events-none absolute -top-10 right-0 z-10 whitespace-nowrap rounded-lg px-3 py-1 text-xs after:absolute after:-bottom-[7px] after:right-6 after:size-3 after:rotate-45 after:content-['']";
// 一覧カードの右下のアイコンボタン共通。色は各ボタンで足す
const SONG_ICON_BUTTON =
  "group inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg";
const SONG_ICON_GREEN = `${SONG_ICON_BUTTON} text-green-900 hover:bg-green-900 hover:text-white`;
const SONG_ICON_RED = `${SONG_ICON_BUTTON} text-red-700 hover:bg-red-700 hover:text-white`;
const SONG_ICON_PINK = `${SONG_ICON_BUTTON} text-fuchsia-500 hover:bg-fuchsia-500 hover:text-white`;
const PAGE_TITLE = "font-display text-xl text-green-900";
const SELECT_BASE =
  "min-h-8 text-xs text-green-900 hover:bg-green-100 hover:text-green-900";

export const UI_STYLES = {
  // Google ログインのボタン（白い丸ボタン・影つき・ホバーでオレンジ枠）
  googleLoginButton:
    "h-8 gap-1 rounded-full border border-input bg-white px-3 font-semibold text-gray-500 drop-shadow-md hover:border-orange-700 hover:bg-white hover:drop-shadow-none",
  // ヘッダーの帯（上に固定。あるある神経衰弱と同じく、下は境界線でなく影。影は紫）
  headerBar: "sticky top-0 z-40 bg-background shadow-md shadow-fuchsia-700/40",
  // 検索フォーム全体（入力欄＋ボタン。スマホは 11rem、PC は 18rem に広げる。ヘッダー内では中央寄せ）
  searchRoot: "relative flex w-44 min-w-0 gap-0.5 sm:w-72",
  // 検索フォームの入力欄（紫の枠・深緑の太字。選択中の輪は globals.css の共通の輪）
  searchInput:
    "h-8 w-full rounded-md bg-white border-fuchsia-500 focus-visible:border-fuchsia-500 focus-visible:ring-0 pl-2 text-green-900 font-bold shadow-none placeholder:text-xs placeholder:font-normal placeholder:text-gray-500",
  // 投稿フォームのボタン（入力欄の枠と同じオレンジ）。ホバー前は影つき＋少し薄い、ホバー後は影なし＋濃い
  // ホバーで地を薄くして、細いオレンジの枠線を出す（枠の太さぶん大きさが変わらんよう、ふだんは透明の枠）
  primaryButton: `${BUTTON_BASE} border border-transparent bg-orange-700 hover:border-orange-700 hover:bg-orange-100 hover:text-orange-700`,
  primaryButtonSize: ORANGE_BUTTON_SIZE,
  // YouTube へ遷移するボタン（YouTube の赤＋白ロゴ＋外部リンクアイコン。素材は templates/assets/youtube-brand。余白もここに含む）
  youtubeButton: `${BUTTON_BASE} min-h-11 gap-0 bg-[#cc0000] pl-0 pr-2 hover:bg-[#a30000]`,
  // ヘッダーの検索ボタン（紫）。ホバーの動きは primaryButton と同じ（地を薄くして、アイコンを元の地の色に反転）
  headerButton: `${BUTTON_BASE} bg-fuchsia-600 hover:bg-fuchsia-100 hover:text-fuchsia-600`,
  // フッターのメニュー：通常は色文字＋色アイコン、ホバーと今いる画面（aria-current）は背景色と文字・アイコン色を反転（アイコンは常に塗りつぶし）
  footerItem:
    "group flex h-14 w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-bold drop-shadow-md hover:text-white hover:drop-shadow-none aria-[current=page]:text-white aria-[current=page]:drop-shadow-none",
  footerIcon: "size-6 fill-current",
  footerToneHome: "text-green-900 hover:bg-green-900 aria-[current=page]:bg-green-900",
  footerTonePost: "text-orange-700 hover:bg-orange-700 aria-[current=page]:bg-orange-700",
  footerToneFavorites: "text-fuchsia-700 hover:bg-fuchsia-700 aria-[current=page]:bg-fuchsia-700",
  // あるある神経衰弱のマイページ（#00cee8）に近い水色（白地で読める濃さ）
  footerToneMypage: "text-cyan-700 hover:bg-cyan-700 aria-[current=page]:bg-cyan-700",
  searchButton: "h-auto min-h-8 self-stretch bg-clip-border px-3 py-0",
  // ヘッダー左の置き場（幅を固定。ロゴとログインボタンが切り替わっても、検索とメニューの位置を動かさない）
  headerLeftSlot: "flex w-[100px] shrink-0 items-center justify-center",
  // ヘッダー左のロゴ（ログイン後。紫、ホバーでオレンジ）
  headerLogo:
    "flex shrink-0 flex-col items-center font-display text-fuchsia-700 drop-shadow-md hover:text-orange-700 hover:drop-shadow-none",
  // ヘッダー左のロゴ画像（イラストだけ。あるある神経衰弱と同じ 32px）と、その下のアプリ名（スマホでも出す）
  headerLogoImage: "h-8 w-auto",
  headerLogoText: "whitespace-nowrap text-xs font-bold leading-4",
  // ヘッダー右の「メニュー」（縦3点のオレンジのアイコン＋白い角丸のドロップダウン）
  headerMenuButton: "flex size-8 items-center justify-center text-orange-700 drop-shadow-md hover:drop-shadow-none",
  headerMenuList: "absolute right-0 top-full z-10 mt-6 w-[210px] rounded-xl bg-white p-2 shadow-lg",
  headerMenuItem: "w-full rounded-lg px-3 py-2 text-left text-sm font-bold hover:bg-yellow-50 text-orange-700 hover:text-red-700",
  headerMenuLogout: "w-full rounded-lg px-3 py-2 text-left text-sm font-bold hover:bg-yellow-50 text-gray-500",
  // トップのキャッチコピー（オレンジの太字・1行）
  catchphrase: "whitespace-nowrap text-[clamp(11px,3.6vw,16px)] font-medium text-orange-700 sm:text-base sm:font-bold",
  // 入力フォームの入力欄（オレンジの太枠・深緑の太字・影なし。選択中の輪は globals.css の共通の輪）
  textInput:
    "rounded-md border-2 bg-white border-orange-600 focus-visible:border-orange-600 focus-visible:ring-0 text-sm font-bold text-green-900 shadow-none placeholder:font-normal placeholder:text-gray-500",
  // 入力欄の右端の×（44px角のタップ領域。文字と重ならんよう入力欄に右余白 inputWithClear を付ける）
  clearButton:
    "absolute right-0 top-0 flex size-11 items-center justify-center rounded-md text-gray-500 hover:text-orange-700",
  inputWithClear: "pr-12",
  // 画面の区切り枠（どちらか一方を選ぶ2択のまとまりを囲む）
  sectionBox: "space-y-4 rounded-lg bg-white p-4",
  // もう一方のセクションで入力が済んだとき、操作できなくして薄く見せる
  sectionDisabled: "pointer-events-none opacity-40",
  // 入力欄の名前（オレンジの小さい文字）
  formLabel: "block text-xs font-bold text-black",
  // 入力欄の文字数表示（グレー・入力欄の右下に重ねる）
  counter:
    "pointer-events-none absolute bottom-2 right-3 text-xs text-gray-500",
  // 吹き出し（入力欄の右上に、手前のボタンに被って出す。下向きのしっぽ付き）
  bubble: `${BUBBLE_BASE} border-2 border-white bg-green-700 font-bold text-white shadow-lg after:bg-green-700`,
  // 入力エラーの吹き出し（bubble と同じ形。お知らせと同じ、濃い黄色の地に黒い太字）
  bubbleError: `${BUBBLE_BASE} border-2 border-white bg-yellow-300 font-bold text-gray-900 shadow-lg after:bg-yellow-300`,
  // 動画を探したときに出す、投稿済みの曲の枠（どこを押しても曲のページへ。曲名のリンクを枠いっぱいに広げる）
  postedCard: "relative space-y-2 rounded-lg border-2 border-green-900 bg-white p-3 hover:bg-green-50",
  postedCardLink: "text-sm font-bold text-green-900 after:absolute after:inset-0 after:content-['']",
  // 候補のモーダルの上に出す「出していない動画がある」の注意書き（太字にしないオレンジの字。細字は使わない決まり）
  searchHiddenNote: "text-center text-sm font-normal text-orange-700",
  // 投稿済みの曲の枠の右下、ハートの左に出す「投稿済み」の字
  postedBadge: "rounded bg-gray-100 px-2 py-0.5 text-xs font-bold text-orange-800",
  // ハートの上に、押す前から出しておく吹き出し（しっぽをハートの真上に寄せる）
  // サムネイルの右の、ハートと「投稿済み」の縦並び。どの幅でもカードの右端（サムネイルの行の右下）に置く
  postedSide: "absolute right-0 bottom-0 flex flex-col items-center gap-1",
  // カードの左右の中央にサムネイルを置く行（投稿済みの曲のカードと、候補のカードで使う）
  thumbCenterRow: "relative flex justify-center",
  // 候補のカードの選ぶ丸の置き場（カードの右上）
  candidateRadioSlot: "absolute top-0 right-0 flex",
  postedFavoriteBubble: "-right-2 after:right-4",
  // 見つかった動画を選ぶモーダル（地は画面と同じ薄紫。一覧が長いときは中で縦にスクロール）と、候補1件の白い枠・選んでいる候補の縁
  candidateDialog: "max-h-[calc(100dvh-6rem)] grid-rows-[minmax(0,1fr)_auto] bg-background pt-12",
  candidateScroll: "min-w-0 space-y-3 overflow-y-auto p-1",
  candidateCard: "block space-y-2 rounded-lg border-2 border-transparent bg-white p-3",
  // アイコンは、名前が折り返しても1行目の高さに置く
  // 投稿者名と再生回数を、動画タイトルの下に1行で並べる
  videoMetaRow: "flex min-w-0 items-start gap-3",
  candidateMeta: "flex min-w-0 items-start gap-1 text-xs text-foreground/75 [&>svg]:size-4 [&>svg]:shrink-0",
  // 候補を選ぶ丸（カードの右上）
  // 縁を太くするため、ブラウザの丸をやめて自前で描く（選ぶと赤い丸に白い輪）
  candidateRadio:
    "size-6 shrink-0 cursor-pointer appearance-none rounded-full border-[3px] border-gray-600 bg-white checked:border-red-600 checked:bg-red-600 checked:shadow-[inset_0_0_0_3px_white] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600",
  candidateCardSelected: "border-red-600 bg-amber-50",
  // まだ選んでいない候補に乗せたとき（選んだ色より薄い縁とクリーム色の地）
  candidateCardHover: "hover:bg-amber-50 hover:outline hover:outline-1 hover:-outline-offset-1 hover:outline-red-400",
  // 候補のモーダルの閉じるボタン（再生の小窓の閉じるボタンと同じ大きさの丸。乗せると地と字の色が入れ替わる）
  dialogCloseInvert:
    "size-7 rounded-full text-foreground hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background",
  // 未入力の必須項目のラベルのハイライト（黄色の背景）
  missing: "rounded bg-yellow-200 px-1",
  // 必須マーク（赤）
  requiredMark: "ml-1 text-xs font-bold text-destructive",
  // 部門ボタン（選択式のボタン。選択済みは深緑背景・太字白文字。選んでいない物はホバー中は枠を文字と同じ深緑にする）
  // 影つき。乗せたとき・選んだときは影を消す（投稿フォームの部門と、絞り込みモーダルの部門・中毒ポイントで使う）
  selectButton: `${SELECT_BASE} not-aria-pressed:hover:border-green-900 px-2 py-1 sm:px-4 shadow-md hover:shadow-none aria-pressed:shadow-none aria-pressed:bg-green-900 aria-pressed:font-bold aria-pressed:text-white aria-pressed:hover:bg-green-700 aria-pressed:hover:text-white`,
  // 絞り込みモーダルの再生順の並び（影は選択肢の側で付ける）
  listenRadioRow: "flex flex-wrap gap-2",
  // 絞り込み用の中毒ポイントボタン（上下の余白を縮める。薄い緑のホバーの地では元の薄い灰色の枠が見えなくなるので、ホバー中は枠を文字と同じ深緑にする。影つきで、乗せたとき・選んだときは影を消す）
  selectButtonCompact: `${SELECT_BASE} not-aria-pressed:hover:border-green-900 bg-white font-bold shadow-md hover:shadow-none aria-pressed:shadow-none px-2 py-1 sm:px-4 aria-pressed:bg-green-900 aria-pressed:font-bold aria-pressed:text-white aria-pressed:hover:bg-green-700 aria-pressed:hover:text-white`,
  // 「絞り込んで再生する」ボタンの行（中央寄せ）とボタン（スマホもPCも大きめ）
  listenTriggerRow: "flex flex-wrap items-center justify-center gap-2",
  listenTrigger: ORANGE_BUTTON_SIZE,
  // 絞り込みモーダルの「再生対象」の1行（左に名前、右に「ふくむ｜だけ｜除く」の切り替え。スマホでも1行）
  // 行と行のあいだに、横の薄い線を入れる
  listenRows: "divide-y divide-green-900/20",
  // 名前＋件数バッジと切り替えが1行に収まらない幅では、切り替えを下の行（右寄せ）へ折り返す
  listenRow: "flex flex-wrap items-center justify-end gap-x-2 gap-y-1 py-1.5",
  listenRowLabel: "mr-auto flex min-w-0 items-center gap-1.5 text-sm break-words text-green-900",
  // 行の名前の末尾の件数バッジ（投稿者のページと同じ緑 green-700 の地に白文字。4.94）
  listenRowCount: "inline-flex shrink-0 items-center rounded-full bg-green-700 px-1.5 py-0.5 text-xs font-bold whitespace-nowrap text-white",
  // 3つ（か2つ）から1つ選ぶ切り替え（つながった枠。枠ごと影を付け、乗せたときは影を消す。選んだ物は部門ボタンと同じ深緑の地・太字の白文字。押せない行は灰色）
  segment: "inline-flex shrink-0 shadow-md hover:shadow-none divide-x divide-green-900 overflow-hidden rounded-lg border border-green-900 bg-white has-[:disabled]:pointer-events-none has-[:disabled]:opacity-40",
  segmentButton: `${SELECT_BASE} cursor-pointer px-3 py-1 whitespace-nowrap aria-pressed:bg-green-900 aria-pressed:font-bold aria-pressed:text-white aria-pressed:hover:bg-green-700 aria-pressed:hover:text-white`,
  // 絞り込みモーダルの下部の「一覧で見る」「再生する」ボタン（2つとも同じ大きさ。色だけ違う）
  listenPlay: ORANGE_BUTTON_SIZE,
  // モーダルの下部に副ボタンがあるとき：1行目に文言（太字・ひと回り大きい字・オレンジ）、2行目にボタン2つ（どの幅でも横並びで半分ずつ。スマホは左右の余白を詰める）
  modalActionStack: "flex-col items-center gap-2 bg-transparent sm:flex-col sm:justify-center",
  modalActionSummary: "text-base font-bold text-orange-700",
  modalActionPair: "grid w-full grid-cols-2 gap-2 max-sm:[&>button]:px-2",
  // マイページの歯車ボタン（絞り込んで再生するボタンの右隣）
  gearButton: "size-10 shrink-0 cursor-pointer rounded-full border-0 bg-transparent text-green-900 hover:bg-cyan-700 hover:text-white sm:size-12",
  // 歯車が無い画面で、歯車と同じ大きさを空ける場所
  gearButtonSpace: "size-10 shrink-0 sm:size-12",
  // プロフィール編集のアイコンのプレビュー（丸）
  profileIconPreview: "flex size-20 items-center justify-center overflow-hidden rounded-full border-2 border-green-900 bg-green-100 text-green-900",
  listenHeader: "text-center",
  listenTitle: "font-bold",
  // 削除確認モーダルの、消す曲の名前（深緑の太字）
  deleteTarget: "font-bold text-green-900",
  // 削除確認モーダルの曲名だけ左揃えにする（題と「元に戻せないよ」は中央のまま）
  deleteTitle: "block text-left",
  // 削除確認モーダルの「元に戻せないよ」（赤・白地で 4.5:1 以上）と、削除ボタン（赤地に白文字。red-600 で 4.76、ホバーの red-700 で 6.42）
  deleteWarning: "text-sm font-normal text-red-700",
  // 赤いボタン（ホバー中は地を薄い赤にして、文字と細い枠を赤に反転する）
  dangerButton: `${BUTTON_BASE} border border-red-600 bg-red-600 hover:border-red-700 hover:bg-red-50 hover:text-red-700`,
  // 確認モーダルの「やめる」（ホバー中は地を薄い緑、細い枠を緑にする）
  cancelButton: "cursor-pointer hover:border-green-900 hover:bg-green-100 hover:text-green-900",
  // 中毒ポイントのチェックボックス（選択済みは部門ボタンと同じ見た目）
  selectCheckbox: `flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 sm:gap-2 sm:px-3 ${SELECT_BASE} has-[:not(:checked)]:hover:border-green-900 has-[:not(:checked)]:hover:bg-green-100 has-[:checked]:bg-green-900 has-[:checked]:hover:bg-green-700 has-[:checked]:font-bold has-[:checked]:text-white shadow-md hover:shadow-none has-[:checked]:shadow-none has-[:disabled]:pointer-events-none has-[:disabled]:opacity-40`,
  // チェックボックス本体
  checkbox: "size-4 accent-green-900",
  // 入力欄の横の補足文（オレンジの小さい文字）
  hintText: "text-sm font-normal text-orange-700",
  // 任意の項目の名前と、その右のチェック1つのまとまり（幅が足りなければチェックが下の行へ折り返す）
  checkField: "flex flex-wrap items-center gap-2",
  // 投稿画面の「探す」ボタンの下の、1日の回数の添え書き
  // 一覧系の画面（ホーム・お気に入り・マイページ・投稿者）の本文の幅と余白
  pageMain: "mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6",
  // 本文の代わりに中央へ出すお知らせ（読み込み中・読み込めなかった・ログインが必要）
  // 一覧が空のときの文（少し濃い灰色。白地で 4.5:1 以上）と、その下の Google ログインボタンの中央寄せ
  emptyMessage: "text-gray-600",
  emptyLogin: "my-3 flex justify-center",
  // 再生リストの画面の、見出しのすぐ下の「条件を見る・変える」ボタンの置き場（中央）
  playlistCondition: "-mt-3 flex justify-center",
  // 再生リストが空のときの「絞り込んで作る」ボタンの置き場（文言の下の中央）
  playlistCreate: "my-3 flex justify-center",
  // 再生リストの画面の曲の並びと、1曲の小さいカード（左に小さいサムネイル、右に文字。どの幅でも横並びで折り返さない）
  playlistList: "space-y-1.5",
  playlistRow: "flex items-center gap-3",
  // 小さいサムネイル（幅 96px・高さ 54px の 16:9。押す的の 44px を下回らない大きさ。thumbButton の上書き）
  playlistThumb: "order-none w-24 sm:w-24",
  // 小さいカードの文字の側（曲名・動画の投稿者名・#中毒ポイントを縦に並べる。押すと曲のページへ）
  playlistBody: "flex min-w-0 flex-1 flex-col gap-1",
  // 小窓に出ている曲は、右上の「再生中」のバッジに曲名が重ならないよう、文字の側を下げる
  playlistBodyPlaying: "pt-3",
  // 再生リストの #中毒ポイント（折り返さず1行で、入りきらない分は末尾を「…」で省く。全部は曲のページで見られる）
  playlistOshi: "block min-w-0 truncate [&>li]:mr-1 [&>li]:inline",
  // アイコン＋文字の行（VideoChannel・SongComment）を、折り返さず1行にして、入りきらない分は末尾を「…」で省く
  oneLineText: "[&>span]:truncate",
  statusMessage: "space-y-2 py-8 text-center text-green-900",
  // ページの見出し（深緑の太字）
  pageTitle: PAGE_TITLE,
  // 中央寄せの見出し（お気に入り・規約などの画面）
  pageTitleCenter: `${PAGE_TITLE} text-center`,
  // マイページ・投稿者の画面の見出し（アイコン＋名前）と、その中のアイコン（白い枠線つき。見出しの書体は太字が無いので、頭文字は本文の書体）
  userPageTitle: `${PAGE_TITLE} flex min-w-0 items-center justify-center gap-1.5 text-center`,
  titleAvatar: "size-7 font-sans text-sm ring-2 ring-white",
  // ホームの見出し（合体ロゴの画像を入れる。スマホは画面幅の半分くらい、PC は少し大きめ）
  homeLogoTitle: "flex justify-center",
  homeLogoImage: "h-auto w-1/2 max-w-[280px] sm:max-w-[320px]",
  // ページの説明文（深緑の細字）
  // 中毒者数順／投稿一覧の切替UI（丸い枠・深緑）
  viewToggle: "-mb-2 inline-flex self-end overflow-hidden rounded-full border-2 border-green-900 bg-white shadow-md transition-shadow hover:shadow-none",
  viewToggleButton:
    "px-4 py-1.5 text-sm font-bold text-green-900 transition-colors aria-pressed:bg-green-900 aria-pressed:text-white",
  // 中毒者数順を選んでいるときの切替UI（お気に入りと同じ紫）
  viewToggleHot: "-mb-2 inline-flex self-end overflow-hidden rounded-full border-2 border-fuchsia-700 bg-white shadow-md transition-shadow hover:shadow-none",
  viewToggleButtonHot:
    "px-4 py-1.5 text-sm font-bold text-fuchsia-700 transition-colors aria-pressed:bg-fuchsia-700 aria-pressed:text-white",
  // 投稿一覧のボタンに、選ばれてへん状態でホバーしたとき：そのボタンの地だけ投稿一覧の箱と同じクリーム色（amber-100）。文字色と全体の紫はそのまま
  viewTogglePostedHover: "hover:not-aria-pressed:bg-amber-100",
  // 中毒者数順のボタンに、選ばれてへん状態でホバーしたとき：そのボタンの地だけ箱と同じピンク（pink-200。全体は紫にしない）
  viewTogglePopularHover: "hover:not-aria-pressed:bg-pink-200",
  // 部門タブの並び（箱の上の帯。横スクロールだけ。縦スクロールは出さない）
  tabList:
    "group-data-horizontal/tabs:h-auto w-full items-end justify-start gap-1 rounded-none bg-transparent p-0 pt-1",
  // 部門タブ1枚=仕切り板（深緑・等幅ラベル。選択中は深緑に白文字で、下の箱の上帯とつながる）
  tabTrigger:
    "group/count flex-wrap max-sm:flex-col max-sm:flex-nowrap gap-x-1 gap-y-0 max-sm:gap-y-0.5 h-auto min-w-0 flex-1 cursor-pointer rounded-t-xl rounded-b-none border-2 border-b-0 border-green-900 bg-white px-2 max-sm:px-1 py-1 font-mono text-sm font-extrabold tracking-wide text-green-900 transition-colors duration-200 hover:bg-green-100 hover:text-green-900 data-active:z-10 data-active:py-2.5 data-active:bg-green-900 data-active:text-white data-active:hover:bg-green-900 data-active:hover:text-green-100",
  // 仕切り板の下の箱（上の深緑の帯が選択中タブと一続き。枠も影も深緑系。フォーカスの輪は globals.css の共通の輪）
  recordBox:
    "-mt-4 rounded-b-xl border-2 border-t-[10px] border-green-900 bg-amber-100 p-3 shadow-none",
  // 中毒者数順にホバー／選択中のときの箱（背景だけピンク pink-200。新着順の amber-100 と同じ濃さ）
  recordBoxHot:
    "-mt-4 rounded-b-xl border-2 border-t-[10px] border-green-900 bg-pink-200 p-3 shadow-none",
  // ランキングの1曲の枠（白地・外枠なし）
  songCard:
    "relative bg-white ring-0 has-[[data-song-link]:hover]:bg-white/80 has-[[data-song-link]:hover]:ring-2 has-[[data-song-link]:hover]:ring-green-900",
  // 再生中の投稿カードの縁（濃いオレンジ）と、色以外でも分かる「再生中」の小さいバッジ（カードの右上。左上の順位に重ねない）。曲のページの灰色の枠線は、再生中は消してオレンジの縁だけにする
  songCardPlaying: "border-transparent ring-2 ring-orange-700",
  playingBadge:
    "absolute top-0 right-3 z-10 inline-flex items-center gap-1 rounded-b-md bg-orange-700 px-2 text-xs font-bold leading-5 text-white",
  // 順位の数字（オレンジ）
  rankNumber:
    "shrink-0 whitespace-nowrap text-center font-display text-lg tabular-nums text-orange-700",
  // 投稿カードのサムネイルの段。スマホは左に小さいサムネイル、右に動画の投稿者名・再生回数・#中毒ポイントを置いて、カードの幅いっぱいを使う（順位を出す一覧では、この段の上に順位の段が来る）。PC は枠を無くして、サムネイルをカードの横並びにそのまま入れる
  songLead: "flex w-full min-w-0 items-start gap-3 sm:contents",
  // スマホでサムネイルの右に置く列（上から 動画の投稿者名・再生回数・#中毒ポイント を左寄せ）。PC は枠を無くす
  songLeadSide: "flex min-w-0 flex-1 flex-col items-start gap-1 sm:contents",
  // 順位を出さない一覧のスマホのカードで、小窓に出ている曲のカードだけ列の上を空けて、右上の「再生中」のバッジに重ならないようにする（順位を出す一覧は、上の順位の段がバッジの高さを受けるので要らない）
  songLeadSideBadgeGap: "max-sm:[[aria-current=true]_&]:pt-3",
  // スマホでサムネイルの右に出す、動画の投稿者名と再生回数（縦並び・左寄せ。PC では出さず、曲名の下の cardVideoMeta を出す）
  cardVideoMetaSide: "flex min-w-0 flex-col items-start gap-0.5 sm:hidden",
  // 投稿カードのサムネイル（スマホは幅 112px の小さい 16:9。PC は今までどおり幅 144px。thumbButton の上書き）
  cardThumb: "order-none w-28 sm:w-36",
  // 順位とお気に入り数のまとまり（スマホは横並びでサムネイルの上の段。次に来るサムネイルの段が幅いっぱいなので、この段だけで1行になる。PC はサムネの左に 順位／ハート／票数 を縦並び）
  rankColumn:
    "flex shrink-0 items-center gap-2 sm:-order-1 sm:w-10 sm:flex-col sm:gap-0.5",
  // タブ名の件数バッジ（スマホはどの部門もタブ名の下。PC はタブの幅に収まればタブ名の末尾、収まらなければ折り返してタブ名の下）（選択中は白地・緑文字に反転）
  tabCount:
    "inline-flex min-w-5 items-center justify-center rounded-full bg-green-900 px-1.5 text-xs font-bold text-white group-data-active/count:bg-white group-data-active/count:text-green-900",
  // 曲名（深緑の太字。部門の書体のクラスを後ろに重ねるので、太さが400しか無い部門の書体では太くならない）
  songTitle: "line-clamp-2 font-display text-base font-bold break-words text-green-900",
  // 投稿者名のリンク（アイコン＋名前。ふだんは少し太い字で影つき、ホバーで影を消して太字・クリーム色の背景）
  userLink:
    "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 font-medium drop-shadow-md hover:bg-amber-100 hover:font-bold hover:no-underline hover:drop-shadow-none",
  // カードの文字側（曲名・ひとこと・中毒ポイント・投稿者・ボタン群を縦に並べる。スマホはサムネイルの段の下に、カードの幅いっぱいで置く。PC はカードの高さいっぱいに伸ばし、ボタン群をカードの右下に置く）
  songBody: "flex min-w-0 basis-full flex-col gap-1.5 sm:basis-0 sm:flex-1 sm:self-stretch",
  // カード最下段（左に投稿者、右にボタン群。全画面共通・重ならない。曲名が1行でも下端に寄せる）
  songFooter: "mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1",
  // 下の段の左端に置く #中毒ポイント（押すと曲のページへ。スマホでは出さず、サムネイルの右の cardOshiSide を出す）
  songFooterOshi: "min-w-0 max-sm:hidden",
  // スマホでサムネイルの右、再生回数の下に出す #中毒ポイント（左寄せ。折り返さず1行で、入りきらない分は末尾を「…」で省く。全部は曲のページで見られる。PC では出さず、下の段の songFooterOshi を出す）
  cardOshiSide: "w-full min-w-0 sm:hidden [&_ul]:block [&_ul]:truncate [&_li]:inline [&_li+li]:ml-1",
  // 投稿者名を出すカード用。スマホでは #中毒ポイントだけで1行を使い、次の行に投稿者名（左）とボタン群（右）を置く。PC では1行で、投稿者名がボタン群のすぐ左に来る
  songFooterOshiWithByline: "basis-full sm:flex-1",
  songActions: "ml-auto flex shrink-0 items-center gap-2",
  // 曲名・中毒ポイント・ひとことをまとめた、曲のページへのリンク（ここに乗っている間、カードの地が少し透けて、深緑の縁が出る）
  songMainLink: "flex min-w-0 flex-1 flex-col gap-1.5",
  // 上のリンクと、投稿者名を出さない一覧（マイページ・投稿者の投稿一覧）のボタン群（下端の右）を並べる行
  songMainRow: "flex min-w-0 flex-1 items-end gap-2",
  oshiList: "flex flex-wrap justify-start gap-1",
  byline: "flex items-center gap-1 text-xs font-normal text-green-900",
  // 投稿カードの投稿者名に重ねる（リンクの押せる範囲を広げる）
  cardBylineWide: "[&_a]:px-3 [&_a]:py-1.5",
  // 投稿者のアイコン（丸・画像が無いときは頭文字）
  avatar:
    "flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-700 text-[10px] font-bold text-white",
  // Xシェアボタン（カード最下段のボタン群。ふだんは背景なし・薄い黒ロゴ・影あり、ホバーでグレー背景・白ロゴ・影なし）
  xShareButton:
    "group inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg hover:bg-gray-600",
  // 見出しの行（マイページ・投稿者のページ）の Xシェアボタン。ふだんはグレー背景・白ロゴ・影あり、ホバーで白背景・黒ロゴ・影なし
  xShareButtonFilled:
    "group inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-600 bg-gray-600 shadow-md hover:bg-white hover:shadow-none",
  // 右端のボタン（お気に入り解除）。ふだんは背景なし、ホバーでページの基調色の背景・白アイコン
  songActionButton: SONG_ICON_GREEN,
  // 他の人の投稿一覧の右端（お気に入り登録/解除。紫）
  songFavoriteButton: SONG_ICON_PINK,
  // 編集ボタン（削除の右隣）
  songEditButton: SONG_ICON_GREEN,
  // 削除ボタン（編集の左隣。ボタン同士は 0.5rem あける）
  songDeleteButton: SONG_ICON_GREEN,
  // 編集画面の削除ボタン（赤。「動画は変更できないよ」の右下）
  songDeleteButtonDanger: SONG_ICON_RED,
  // ホバー前後でアイコンを切り替える（片方を隠す）
  iconBeforeHover: "size-5 group-hover:hidden",
  iconAfterHover: "hidden size-5 group-hover:block",
  // お気に入り登録ボタン（ランキング一覧用。Xシェアの左隣。スマホでは件数の右・Xシェアの左に並べる）
  favoriteButton: SONG_ICON_PINK,
  // お気に入り数（紫。スマホでは順位の右隣に横並び）
  favoriteCount:
    "inline-flex items-center gap-1 whitespace-nowrap max-sm:flex-row sm:flex-col sm:gap-0 shrink-0 text-sm font-bold tabular-nums text-fuchsia-700",
  // 曲のページのお気に入り数（部門・中毒ポイントの行の右端。どの幅でもハートと数字を横並び）
  favoriteCountInline:
    "ml-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-bold tabular-nums text-fuchsia-700",
  // アイコンだけのボタンにホバーしたとき出る機能名の吹き出し（対象ボタンの真上に固定表示。グレーの地に細い白枠）。
  // 文面の改行はそのまま出す。画面の端からはみ出す分は --tip-shift で内へ寄せ、しっぽはボタンの真上に残す
  iconTooltip:
    "pointer-events-none fixed z-[9999] -translate-x-1/2 -translate-y-full -mt-2.5 ml-[calc(var(--tip-shift,0px)*-1)] whitespace-pre text-center rounded-md border border-white bg-gray-600 px-2 py-1 text-xs font-bold text-white after:border-b after:border-r after:border-white after:-bottom-1 after:absolute after:left-[calc(50%+var(--tip-shift,0px))] after:size-2 after:-translate-x-1/2 after:rotate-45 after:bg-gray-600 after:content-['']",
  // 虫眼鏡ボタンと、スマホの小窓の「前へ」「次へ」は、吹き出しをボタンの下に出す
  iconTooltipBelow:
    "pointer-events-none fixed z-[9999] -translate-x-1/2 mt-2.5 ml-[calc(var(--tip-shift,0px)*-1)] whitespace-pre text-center rounded-md border border-white bg-gray-600 px-2 py-1 text-xs font-bold text-white after:border-t after:border-l after:border-white after:-top-1 after:absolute after:left-[calc(50%+var(--tip-shift,0px))] after:size-2 after:-translate-x-1/2 after:rotate-45 after:bg-gray-600 after:content-['']",
  // 中毒ポイントの表示（「#中毒ポイント」・背景なし）
  oshiTag: "text-xs font-normal text-green-900",
  // 部門の書体のクラスの後ろに重ねて、中毒ポイントを細く見せる（セロトニンの縁取りを外す。ほかの部門は元から細い書体）
  oshiTagThin: "[-webkit-text-stroke:0]",
  // 投稿カードで、動画の投稿者名と再生回数を横1行に並べる（曲名のすぐ下、ひとことの上）
  cardVideoMeta: "flex min-w-0 items-start gap-x-2 max-sm:hidden",
  // 投稿カードに出す、ひとことの頭の部分
  // 色は画面の色（深緑。お気に入りとマイページでは、その画面の濃い色に差し替わる）
  cardComment: "text-sm font-medium text-green-900 [&>span]:truncate",
  // ひとことの1行目の頭に、吹き出しのアイコンを置く（全画面で同じ形）
  commentRow: "flex min-w-0 items-start gap-1 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
  // 投稿画面のひとこと欄。1行目だけ字を下げ、空いた所に吹き出しのアイコンを置く
  commentInputIndent: "indent-5",
  commentInputIcon: "pointer-events-none absolute top-3 left-3 size-4 text-green-900",
  // 投稿カードの中毒ポイントは灰色にして、ひとことを目立たせる（曲のページは緑のまま）
  oshiTagGray: "text-[#757575]",
  // 投稿カードの「#センシティブ」。中毒ポイントの列の末尾に、少し間を空けて赤で出す（灰色の中毒ポイントと見分ける）
  sensitiveTagGap: "ml-2",
  sensitiveTag: "text-red-700",
  // 投稿カードの「#センシティブ」だけ少し太くする（本文の書体なので太さが効く。再生リストと曲のページは部門の書体のまま）
  sensitiveTagBold: "font-semibold",
  // 部門の書体のクラスの後ろに重ねて、カードの曲名を太く見せる（部門の書体は太さが1つしか無いので、縁取りで太らせる）
  songTitleBold: "[-webkit-text-stroke:0.5px_currentColor]",
  // 副ボタン（白地・オレンジ枠）
  secondaryButton:
    "cursor-pointer border-orange-600 bg-white text-orange-700 shadow-md hover:bg-orange-50 hover:text-orange-700 hover:shadow-none",
  // 一覧の下の「皆の感想を X で見る」ボタンの行（中央寄せ）
  xReviewsRow: "flex justify-center",
  // 「皆の感想を X で見る」ボタン（X は黒のロゴ画像。白地・オレンジ枠・影あり、ホバーで薄いオレンジ・影なし）
  xReviewsButton:
    "inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-orange-600 bg-white px-4 text-sm font-bold text-orange-700 shadow-md hover:bg-orange-50 hover:shadow-none",
  // ヘッダー検索の候補リスト（白・角丸・影つき。入力欄の下に重ねる。スマホはヘッダーのすぐ下に、画面の左右いっぱい（余白 0.5rem）で出す。PC は検索フォームの中央にそろえて 32rem まで広げ、画面からはみ出さない）
  suggestList:
    "fixed inset-x-2 top-14 z-50 mt-1 max-h-72 overflow-y-auto rounded-lg border border-fuchsia-200 bg-white py-1 shadow-lg sm:absolute sm:left-1/2 sm:right-auto sm:top-full sm:w-[32rem] sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2",
  // 候補の1行（深緑・1行省略。ホバー／キーボード選択は薄い紫背景＋濃いオレンジ文字）
  suggestItem:
    "cursor-pointer truncate px-3 py-2 text-sm text-green-900 hover:bg-fuchsia-100 hover:text-orange-800 aria-selected:bg-fuchsia-100 aria-selected:text-orange-800",
  // 候補が無いときの案内文（グレー・中央寄せ）
  suggestEmpty: "px-3 pt-3 text-center text-sm text-gray-500",
  // 候補の代わりに出す「読み込み中」「読み込めなかった」
  suggestStatus: "px-3 py-3 text-center text-sm text-gray-500",
  // 「自分で曲を投稿」ボタン（オレンジ。ホバー前は影つき・ホバー後は影なし）
  newPostButton: `${BUTTON_BASE} mx-auto my-3 flex w-fit items-center rounded-lg bg-orange-700 ${ORANGE_BUTTON_SIZE} border border-transparent hover:border-orange-700 hover:bg-orange-100 hover:text-orange-700`,
  // 視聴モーダルの項目名（深緑の太字の小見出し）
  listenGroupTitle: "mb-2 text-sm font-bold text-green-900",
  // 一覧の上の「中毒ポイントで絞り込む」。見出しと選択肢を中央にそろえる
  oshiFilterBox: "mb-3 flex flex-col items-center",
  // 再生中の小窓（スマホ・PC とも、フッターのすぐ上に横長で固定。薄いオレンジ地・上端に白枠。文字とアイコンは深緑）
  miniPlayer:
    "fixed inset-x-0 bottom-[calc(4rem+1px+env(safe-area-inset-bottom))] z-50 rounded-t-xl border-t-4 border-white bg-orange-300 p-3",
  // 小窓の中身（PC で横に広がりすぎんよう、本文と同じ幅で中央に寄せる）
  miniPlayerInner: "mx-auto w-full max-w-3xl space-y-3",
  // 小窓が出ている間、本文が隠れんようにする下の余白（縮小時／展開時）
  miniPlayerSpacerCollapsed: "h-14 shrink-0",
  miniPlayerSpacerExpanded: "h-60 shrink-0",
  // 小窓の曲名（深緑の太字・1行省略）
  miniPlayerTitle:
    "min-w-0 flex-1 overflow-hidden text-sm font-extrabold text-green-900",
  // 小窓の操作ボタン（前へ・次へ。深緑のアイコンだけ・背景なし。ホバーで少し明るい丸。前（次）の曲が無いときは薄い色にして押せなくする）
  miniPlayerButton:
    "inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-green-900 hover:bg-orange-200 disabled:cursor-not-allowed disabled:text-green-900/40 disabled:hover:bg-transparent",
  // 縮小表示のとき、余白を小さくする（外枠と中身）
  miniPlayerCompact: "px-3 py-1 sm:p-3",
  // 拡大表示は、右上の角を丸めない（外のつまみと地続きにして、間に白い隙間を出さない）
  miniPlayerExpanded: "rounded-tr-none sm:rounded-tr-xl",
  miniPlayerButtonCompact: "size-9",
  miniPlayerInnerCompact: "space-y-0",
  // 拡大表示の X シェアボタン（白地に黒アイコン。音量の行に並べる。ホバーは一覧の X シェアと同じ、グレーの地に白アイコン）
  miniPlayerShare:
    "group inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white hover:bg-gray-600",
  // 小窓の「再生リスト」と、拡大表示の「投稿を見る」のボタン（音量の行に X シェアと並べる。「再生リスト」は、スマホの縮小表示の曲名の行にも出し、大きさはどこでも 40px。白地に深緑のアイコン。ホバーで深緑の地・白い塗りつぶしのアイコン）
  miniPlayerOpenPost:
    "group inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-green-900 hover:bg-green-900 hover:text-white focus-visible:bg-green-900 focus-visible:text-white",
  miniPlayerClose:
    "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-green-900 hover:bg-orange-200",
  // 小窓の終了ボタン（スマホは 40px、PC は 28px。赤いアイコン。ホバーで赤地に白）
  miniPlayerStop:
    "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-red-700 sm:size-7 hover:bg-red-700 hover:text-white focus-visible:bg-red-700 focus-visible:text-white",
  // 拡大表示の縮小ボタン（スマホだけ。PC は縮小表示が無いので出さない。小窓の外の右上に、小窓と同じ薄いオレンジ地のつまみ型で載せる。右側は画面の端で切れて見えるよう、右の角を丸めず右の枠も付けない）
  miniPlayerCloseOutside:
    "absolute right-0 -top-12 inline-flex sm:hidden h-12 w-14 cursor-pointer items-center justify-center rounded-tl-xl border-4 border-r-0 border-b-0 border-white bg-orange-300 pr-1 text-green-900 hover:bg-orange-200",
  // 音量スライダー（つまみと軌道をオレンジに）
  miniPlayerVolume: "mini-player-gauge w-full cursor-pointer",
  // サムネイルボタン（16:9・角丸・読み込み前は薄いグレー。ホバーで少し拡大）
  thumbButton:
    "group relative order-3 block aspect-video w-full shrink-0 sm:order-none cursor-pointer overflow-hidden rounded-lg bg-gray-200 sm:w-36",
  // サムネイル画像（ホバーで少し明るく・拡大）
  thumbImage:
    "size-full object-cover transition duration-200 group-hover:scale-105 group-hover:brightness-110",
  // サムネイルの上の再生アイコンの丸（中央・半透明の黒丸）
  thumbPlayCircle:
    "absolute inset-0 m-auto flex size-9 items-center justify-center rounded-full bg-black/50 text-white transition group-hover:scale-110 group-hover:bg-black/60",
  // サムネイルの右下に重ねる動画の長さ（黒地に白字。YouTube の出し方に合わせる）
  thumbDuration: "absolute right-1 bottom-1 rounded bg-black/80 font-normal text-white tabular-nums",
  // 長さの文字の大きさ。一覧と曲の詳細は大きめ、再生リストの小さいサムネは小さめ
  thumbDurationSize: "px-1.5 text-sm leading-5",
  thumbDurationSizeSmall: "px-1 text-xs leading-4",
  // --- 投稿詳細画面 ---
  // 画面の背景は付けず、他の画面と同じ薄紫の地をそのまま見せる
  detailPage: "w-full flex-1",
  // 投稿の編集画面も、背景は付けず薄紫の地のまま
  editPage: "w-full flex-1",
  // 編集画面の動画タイトル（PC は少し小さく）
  editTitle: "font-display text-xl text-green-900 sm:text-lg",
  // 編集画面のサムネイル（左）と、その右の注意書き・削除ボタン
  editVideoRow: "flex items-stretch gap-3",
  editVideoSide: "flex min-w-0 flex-1 flex-col items-end justify-between gap-2 [&>p]:self-start",
  // 編集画面の「更新」ボタンの行（右端）
  editSubmitRow: "flex justify-end",
  // 編集画面の小さいサムネイル（見た目だけ。再生しない）
  thumbSmall: "aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-black/10",
  detailInner: "mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6",
  // 曲情報の白い枠
  detailCard:
    "relative flex flex-col gap-4 rounded-lg border border-green-900/20 bg-white p-4",
  // 部門バッジ・#中毒ポイント・お気に入り数の行。スマホは1段目に部門バッジ（左）とお気に入り数（右端）、2段目に中毒ポイント。PC は1行で、中毒ポイントだけが自分の幅の中で折り返す
  detailBadgeRow: "flex flex-wrap items-center gap-2 sm:flex-nowrap",
  detailOshiList: "order-last basis-full sm:order-none sm:min-w-0 sm:flex-1 sm:basis-auto",
  // 部門バッジ（深緑地・白文字）
  detailCategoryBadge:
    "rounded-full bg-green-900 px-3 py-0.5 text-xs font-bold text-white",
  detailTitle: "font-display text-xl text-green-900",
  // 曲のページのサムネイル（左に小さく。スマホは投稿カードと同じ幅 112px、PC は 160px。thumbButton の上書き）
  thumbDetail: "order-none w-28 sm:w-40",
  // 曲のページで、小さいサムネイル（左）と、動画の投稿者名・再生回数（右）を横に並べる。曲名はこの下
  detailLead: "flex items-start gap-3",
  // 投稿者（左）と、一覧のカードと同じアイコンのボタン群（右）
  // 曲のページで、サムネイルの右に動画の投稿者名と再生回数を縦に並べる（左寄せ。スマホの投稿カードと同じ形）
  detailVideoMeta: "flex min-w-0 flex-1 flex-col items-start gap-1",
  detailByRow: "flex items-center justify-between gap-2",
  detailComment: "text-sm text-green-900",
  // 自分の投稿一覧から、マイページへ戻るリンク
  ownPageLink: "text-sm text-green-900 underline hover:no-underline",
  // 曲のページの通報ボタン（投稿者名の行の左下の、赤い旗のアイコンと「曲じゃないかも？」の文字）
  reportButton:
    "inline-flex cursor-pointer items-center gap-1 self-start rounded-lg px-2 py-1 text-xs text-red-700 opacity-70 hover:bg-red-700 hover:text-white hover:opacity-100",
  // 通報したあと、通報ボタンの代わりに同じ位置へ出す小さい文字
  reportedNote: "self-start text-xs text-gray-500",
  // 送信ボタン
  submitButton: "rounded-lg font-semibold",
} as const;
