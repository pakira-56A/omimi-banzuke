// 部門名・中毒ポイント・上限値は、ここだけに書く（仕様の正本は docs/design.md）。

export const APP_NAME = "お耳が中毒番付";

// X のシェアの文に付けるハッシュタグ（半角スペースでつなぐ）
export const SHARE_HASHTAGS = `#${APP_NAME} #RUNTEQ祭`;

// X のシェアの文で、曲名・投稿一覧の名前のすぐ後ろに付ける言葉
export const SHARE_SUFFIX = "を布教します";

// アプリの公開URL（Xシェアの投稿詳細URLに使う）。Vercel では本番のドメインが自動で入る（PRごとの試し用URLでも、シェアするのは本番のURL）。手元では localhost
const PRODUCTION_HOST = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = PRODUCTION_HOST ? `https://${PRODUCTION_HOST}` : "http://localhost:3000";

// shareEmoji は、曲の X シェアの文の最後に付ける絵文字（画面の部門アイコンに近いもの）
export const CATEGORIES = [
  { id: "dopamine", label: "ドーパミン", shareEmoji: "💥" },
  { id: "serotonin", label: "セロトニン", shareEmoji: "🌿" },
  { id: "laugh", label: "微笑み", shareEmoji: "😊" },
] as const;

export const OSHI_POINTS = [
  { id: "voice", label: "声" },
  { id: "singing", label: "歌い方" },
  { id: "lyrics", label: "歌詞" },
  { id: "sound", label: "音" },
  { id: "rhythm", label: "リズム" },
] as const;

// YouTube を言葉で探すときに寄せる国と言語（日本で見られている動画・日本語の動画を先に出す）
export const SEARCH_REGION = { regionCode: "JP", relevanceLanguage: "ja" } as const;

export const LIMITS = {
  searchesPerUserPerDay: 5,
  // YouTube に1回で頼む件数（再生回数の多い動画などを外す前の数）
  searchResultCount: 20,
  searchKeywordMaxLength: 100,
  // ブラウザから届く ID（曲など）の長さの上限。実際の ID は12文字。長すぎる値を DB まで通さない
  idMaxLength: 64,
  // 1人が1日に、YouTube へ動画の情報を聞ける回数（URL の確認と、投稿するときの確かめ直しの合計）。アプリ全体の枠は1日約1万回
  videoLookupsPerUserPerDay: 120,
  // 上の回数のうち、投稿のために残しておく分。URL の確認は、残りがこの数になったら断る（確認だけ通って、投稿で断られる形にしない）
  videoLookupsKeptForPosting: 20,
  // 同じ言葉の検索結果を使い回す時間
  searchCacheHours: 24,
  // 探した言葉に当てはまる投稿済みの曲を、案内に出す数
  postedMatchCount: 5,
  // 1人が1分にお気に入りを付ける・外す回数（両方の合計）。仮の値
  favoriteChangesPerUserPerMinute: 30,
  // ハートを連打したとき、次を送るまでに待つ時間（ミリ秒）。待つ間に押された分は、最後の状態だけを送る
  favoriteResendMs: 500,
  // お気に入りを保存したあと、押した状態を見せておく時間（ミリ秒）。取り直した一覧が届くまでに、元の表示へ戻らないようにする
  favoriteKeepMs: 10_000,
  maxViewCount: 3_000_000,
  // 曲の再生を始める秒（URL の t= など）として受け付ける上限（24時間）
  maxStartSeconds: 24 * 60 * 60,
  oshiCommentMaxLength: 50,
  // 投稿カードに出す、ひとことの頭の文字数。超えた分は「...」にする
  cardCommentLength: 18,
  // 通報がこの件数たまったら、投稿を自動で隠す
  reportsToHide: 3,
  // 1人（1アカウント）が1分に通報を送れる回数（投稿をまたいだ合計）。仮の値
  reportsPerUserPerMinute: 10,
  // 1人が1分に、投稿を編集・削除できる回数（両方の合計）。仮の値
  postChangesPerUserPerMinute: 10,
  // 1人が1分に、プロフィールを保存できる回数。仮の値
  profileSavesPerUserPerMinute: 5,
  userNameMaxLength: 15, // 最初の名前は Google の登録名なので、「Taro Yamada」（11文字）などが切れない長さ
  iconSizePx: 128, // アイコンの縦横。ブラウザで縮めてから送る
  iconMaxBytes: 24 * 1024, // 縮めたアイコン（JPEG）の重さの上限。サーバーで確かめる
  playerSizePx: 200,
  youtubeDataRetentionDays: 30,
} as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type OshiPointId = (typeof OSHI_POINTS)[number]["id"];

// 部門ごとの書体。部門と書体の対応は、ここだけに書く（シェア画像と画面で同じ書体を使う）。
// ogpFile はシェア画像を描くときのファイル（src/assets/fonts/）、className は画面の部門名とひとことに付けるクラス。
// 画面の書体は layout.tsx で読み込み、globals.css の --font-category-* でつなぐ。書体に無い字は本文の書体（M PLUS Rounded 1c）で出る。
// 太さ：セロトニン（Kaisei Decol）は 700 が一番太いので、細い縁取りを足して太らせる。ドーパミン（Omimi Gothic）と微笑み（Mochiy Pop One）は、少し細くした版を使う。どちらも 400 しか無いので、
// 親の太字を引き継いで偽の太字にならないよう font-normal と偽の太字の禁止を付ける
export const CATEGORY_FONTS: Record<CategoryId, { ogpFile: string; className: string }> = {
  serotonin: { ogpFile: "KaiseiDecol-Bold.ttf", className: "font-category-serotonin font-bold [-webkit-text-stroke:0.3px_currentColor]" },
  dopamine: { ogpFile: "OmimiGothic-Thin.ttf", className: "font-category-dopamine font-normal [font-synthesis-weight:none]" },
  laugh: { ogpFile: "MochiyPopOne-Thin.ttf", className: "font-category-laugh font-normal [font-synthesis-weight:none]" },
};

export const APP_CATCHPHRASE = "なーんか脳を焼かれた気がする曲を、布教しよう！";

export const FOOTER_NAV = [
  { id: "home", label: "ホーム", href: "/", needsLogin: false },
  // 画面を作ったら href を足す
  { id: "post", label: "投稿", href: "/post/create", needsLogin: false },
  { id: "favorites", label: "お気に入り", href: "/favorites", needsLogin: true },
  { id: "mypage", label: "マイページ", href: "/mypage", needsLogin: true },
] as const;

// 未ログインでログイン後のメニューを押したときのメッセージ（あるある神経衰弱と同じ）
export const LOGIN_REQUIRED_MESSAGE = "Googleログインが必要だよ〜！";

// サーバー側の本人確認で断るときの文言（src/lib/auth/guards.ts）
// ログインに失敗してホームへ戻ったときに出す
export const LOGIN_ERROR_MESSAGE = "ログインできなかったよ〜！もう一度ためしてね";
export const LOGOUT_ERROR_MESSAGE = "ログアウトできなかったよ〜！もう一度ためしてね";

// 画面のデータ（DB）を待っている間と、取れなかったときの文言
export const PAGE_DATA = {
  loading: "読み込み中…",
  errorTitle: "データを読み込めなかったよ〜！",
  errorBody: "時間をおいて、もう一度ためしてね",
  retry: "もう一度読み込む",
} as const;

export const AUTH_ERRORS = {
  loginRequired: "ログインが必要です",
  notOwner: "自分の投稿ではありません",
  songNotFound: "投稿が見つかりません",
  ownerOnly: "この操作はできません",
} as const;

// 投稿・編集・削除・動画を探す処理が断るとき・失敗したときの文言
export const POST_ERRORS = {
  invalid: "入力した内容を確かめて、もう一度ためしてね",
  commentRequired: "ひとことを書いてね",
  failed: "うまくいかなかったよ〜！時間をおいて、もう一度ためしてね",
  // 新しい版に替わる前から開いていた画面で操作したとき（待っても直らず、再読み込みすると直る）
  outdated: "お耳番付が新しくなったよ！画面を再読み込みしてね",
  youtubeFailed: "YouTube に確かめられなかったよ〜！時間をおいて、もう一度ためしてね",
  videoLookupsUsedUp: "今日確かめられる動画の数を使い切ったよ。日付が変わったら、またためしてね",
  youtubeQuota: "今日の検索枠は終わり。URL を貼れば投稿できるで",
  tooMany: "編集や削除が続いているよ。1分くらい待ってから、もう一度ためしてね",
} as const;

// 投稿できない動画の理由
export const VIDEO_REFUSALS = {
  unavailable: "投稿できへん動画やわ（非公開・埋め込み不可など）",
  over: `${LIMITS.maxViewCount / 10_000}万回より多く再生されてる有名曲やから、投稿できへんわｺﾞﾒﾝ`,
} as const;
export type VideoRefusal = keyof typeof VIDEO_REFUSALS;

// Google の登録名が空のときに入れる仮の名前
export const DEFAULT_USER_NAME = "ななしさん";

// 最初のユーザー名（Google の登録名）を切る字数。ユーザー名の上限と同じ
export const INITIAL_USER_NAME_MAX_LENGTH = LIMITS.userNameMaxLength;

// お気に入り一覧の画面の見出し
export const FAVORITES_TITLE = "お気に入り";

// 再生リストの画面（/playlist）。プレイヤーの今の並びを、再生順のまま見せる
export const PLAYLIST = {
  path: "/playlist",
  title: "再生リスト",
  // 曲があるときの画面の見出し。duration は合計の再生時間（タブ名は、曲数をサーバーで知れないので title のまま）
  titleWithCount: (count: number, duration: string) => `${count}件（${duration}）の再生リスト`,
  empty: "再生リストはまだ空やで",
  // 空のときのボタン。押すと、その場で絞り込みモーダルが開く
  create: "絞り込んで作る",
} as const;

// お気に入りの保存を断るときの文言
export const FAVORITE_ERRORS = {
  ownSong: "自分の投稿はお気に入りにできないよ",
  tooMany: "ちょっと押しすぎかも！1分くらい待ってから、もう一度ためしてね",
} as const;

// マイページのプロフィール編集モーダルの文言
export const PROFILE_EDIT = {
  button: "変更",
  title: "変更",
  iconLabel: "ユーザーアイコン",
  nameLabel: "ユーザー名",
  save: "保存する",
  saved: "プロフィールを保存したよ",
} as const;

// プロフィールを保存できなかったときの文言
export const PROFILE_ERRORS = {
  loginRequired: LOGIN_REQUIRED_MESSAGE,
  nameEmpty: "ユーザー名を入れてね",
  nameTooLong: `ユーザー名は${LIMITS.userNameMaxLength}文字までだよ`,
  iconInvalid: "この画像は使えないよ。別の画像を選んでね",
  failed: "保存できなかったよ〜！時間をおいて、もう一度ためしてね",
  tooMany: "保存が続いているよ。1分くらい待ってから、もう一度ためしてね",
} as const;

export const LOGOUT_LABEL = "ログアウト";
export const LEGAL = {
  terms: { label: "利用規約", href: "/terms" },
  privacy: { label: "プライバシーポリシー", href: "/privacy" },
  updatedAt: "2026年12月30日",
  // 問い合わせ先は Google フォーム（本名・住所・個人のメールアドレスは書かない）
  contact: { label: "お問い合わせフォーム", href: "https://forms.gle/FcjhxVNLfZFjMdUGA" },
} as const;

// 「その他」メニューから移る画面。ログアウトは画面でなく操作なので、header-menu.tsx で別に出す
export const MENU_LINKS = [LEGAL.terms, LEGAL.privacy] as const;

// ヘッダーの文言（ログイン・検索・メニュー）
export const HEADER = {
  loginLabel: "Googleでログイン",
  login: "ログイン",
  searchPlaceholder: "曲名・歌手名",
  searchClear: "入力と検索結果を消す",
  searchLabel: "投稿済みの曲を探す",
  searchButton: "探す",
  suggestLabel: "曲の候補",
  menuLabel: "メニュー",
} as const;

export const SEARCH_EMPTY_MESSAGE = "まだないよ！投稿しよう！";
export const SEARCH_NEW_POST_LABEL = "自分で曲を投稿";

// 「視聴する」モーダルの文言・選択肢
export const LISTEN = {
  buttonLabel: "絞り込んで再生する",
  title: "再生する曲を絞り込む",
  categoryLabel: "何を出したい？",
  oshiLabel: "中毒ポイント",
  targetLabel: "再生対象",
  orderLabel: "再生順",
  // モーダルの下部。1行目に「N件（合計の再生時間）を」、2行目に「一覧で見る」「再生する」のボタン2つ
  summary: (count: number, duration: string) => `${count}件（${duration}）を`,
  submitLabel: "再生する",
  // ボタンの読み上げ用の名前（押す前に曲数が分かるように、件数を入れる）
  submitAria: (count: number) => `${count}件を再生する`,
  viewListAria: (count: number) => `${count}件を一覧で見る`,
  // 絞り込んだ曲を、再生せずに再生リストの画面で見るボタン
  viewListLabel: "一覧で見る",
  orders: [
    { id: "shuffle", label: "シャッフル" },
    { id: "popular", label: "中毒者数順" },
    { id: "newest", label: "新着順" },
  ],
  // 「再生対象」の行（行ごとに、下の modes から1つ選ぶ）
  targets: [
    { id: "favorites", label: "お気に入り" },
    { id: "mine", label: "自分の投稿" },
    { id: "sensitive", label: "センシティブ" },
  ],
  // 投稿者のページで開いたときだけ足す行（「<投稿者の名前>の投稿」。「除く」は選べない）
  userTarget: { id: "user", label: (name: string) => `${name}の投稿` },
  // 行ごとの切り替え（ふくむ＝絞らない／だけ＝その曲だけにする／除く＝その曲を外す）
  modes: [
    { id: "include", label: "ふくむ" },
    { id: "only", label: "だけ" },
    { id: "exclude", label: "除く" },
  ],
  // 再生リストの画面で、絞り込みモーダルを開き直すボタン（今の条件が選ばれた状態で開くので、確認も変更もここでする）
  changeLabel: "条件を見る・変える",
  // 「再生対象」の行の名前の末尾に出す、その行に当たる曲の数
  rowCount: (count: number) => `${count}件`,
} as const;

// ホームの表示切り替え（中毒者数順 / 投稿一覧）。投稿一覧のラベルは画面（ホーム=ranking・マイページ=mine・投稿者ページ=user）で変える
export const HOME_VIEWS = [
  { id: "posted", label: { ranking: "全投稿一覧", mine: "自分の投稿一覧", user: "投稿一覧" } },
  { id: "popular", label: { ranking: "中毒者数順", mine: "中毒者数順", user: "中毒者数順" } },
] as const;
export type HomeViewVariant = keyof (typeof HOME_VIEWS)[number]["label"];
export type HomeViewId = (typeof HOME_VIEWS)[number]["id"];
export const HOME_VIEW_LABEL = "表示の切り替え";

export type ListenOrderId = (typeof LISTEN.orders)[number]["id"];
// 絞り込みモーダルの「再生対象」の行（お気に入り・自分の投稿・センシティブ・投稿者）と、行ごとの切り替え
export type ListenRowId = (typeof LISTEN.targets)[number]["id"] | typeof LISTEN.userTarget.id;
export type ListenModeId = (typeof LISTEN.modes)[number]["id"];
// 「だけ」にしている行（all は、どの行も「だけ」にしていない＝全投稿）
export type ListenTargetId = "all" | ListenRowId;

// 自分の投稿一覧（/users/<自分のID>）を X でシェアするボタン・自分で開いたときのリンクの文言
export const USER_PAGE = {
  shareLabel: "投稿一覧をシェア",
  // ホバーで出す吹き出し（1行目が名前、2行目が機能名）
  shareTip: (name: string) => `${name}の\n投稿一覧をシェア`,
  shareText: "が中毒になった曲一覧",
  shareEmoji: "🎧🎶",
} as const;

// 曲カードのサムネイルボタンの文言
export const THUMBNAIL = {
  playLabel: () => "再生",
  pauseLabel: "一時停止",
} as const;

// 再生の小窓の状態を、ページの読み直し（ログイン・ログアウト）をまたいで保つための置き場（sessionStorage。タブを閉じると消える）
export const PLAYER_STORAGE = {
  key: "omimi-banzuke:player",
  // 保存する形を変えたら増やす（古い形の値は捨てる）
  version: 1,
  // 保存する並びの曲数の上限。超える分は、今の曲のまわりだけを残す
  maxQueue: 200,
  // 再生位置・曲の長さとして受け付ける秒数の上限。開始秒もそのまま再生位置になるので、同じ値にそろえる
  maxSeconds: LIMITS.maxStartSeconds,
  // YouTube の動画 ID として受け付ける文字
  videoIdPattern: /^[\w-]{1,64}$/,
} as const;

// 「いまログインしたところ」の印の置き場（sessionStorage。タブを閉じると消える）。マイページで、ログイン直後だけユーザー名を目立たせるのに使う
export const JUST_LOGGED_IN_STORAGE = {
  key: "omimi-banzuke:just-logged-in",
} as const;

// 投稿画面に入力した内容を、ログインして戻るまで（画面が古い版のままなら、再読み込みするまで）取っておく置き場（sessionStorage。タブを閉じると消える）
export const POST_DRAFT_STORAGE = {
  key: "omimi-banzuke:post-draft",
  // 保存する形を変えたら増やす（古い形の値は捨てる）
  version: 2,
  // 下書きとして受け付ける URL の長さの上限
  maxUrlLength: 2000,
} as const;

// 再生中の小窓の文言
export const PLAYER = {
  label: "再生中",
  pausedLabel: "一時停止中",
  mutedLabel: "ミュート中",
  play: "再生",
  pause: "停止",
  prev: "前へ",
  next: "次へ",
  volume: "音量",
  mute: "ミュート",
  unmute: "ミュート解除",
  seek: "再生位置",
  close: "終了",
  collapse: "縮小",
  expand: "拡大",
  openPost: "投稿を見る",
  openPlaylist: "再生リスト",
  video: "YouTube のプレーヤー",
  allFailed: "再生できる曲が無かったわｺﾞﾒﾝ",
  // 並びの途中の1曲が再生できず、次の曲へ進んだとき
  skipped: (title: string) => `「${title}」は再生できへんから、次の曲へ飛ばしたで`,
  // 再生できなかったときに YouTube が返した番号（原因を調べる手がかり。知らせの2行目に出す）
  errorCode: (code: number) => `YouTube のエラー番号：${code}`,
  loadFailed: "YouTube のプレーヤーを読み込めへんかった。通信を確かめて、もう一度押してな",
} as const;

// Xシェアボタンの名前（吹き出しと読み上げ）
export const X_SHARE_LABEL = "投稿をシェア";

// 一覧の下に置く、X のハッシュタグ検索を開くボタンの文言
// 一覧の下のボタンの文言。「X」の所は X のロゴ画像を挟む（読み上げ用は label）
export const X_REVIEWS_LABEL = {
  before: "皆の感想を",
  after: "で見る",
  label: "皆の感想をXで見る",
} as const;

// 投稿画面（/post/create）と編集画面の入力欄の文言
export const POST_FORM = {
  categoryLabel: "聴くと何が出るとおもう？",
  oshiLabel: "中毒ポイントは？",
  commentLabel: "なんで中毒なんだろう？",
  // 投稿者が付ける印（任意）。名前の右に「yes」のチェックを置く
  sensitiveLabel: "センシティブな表現ある曲？",
  sensitiveYes: "yes",
  searchHeading: "YouTubeで探して投稿するなら",
  searchPlaceholder: "曲名・歌手名",
  searchHint: "曲の動画を選んでね",
  searchClear: "入力と検索結果を消す",
  searchButton: (remaining: number) => `探す（残り${remaining}回）`,
  // 未ログインのとき（残りの回数は分からないので出さない）
  searchLogin: "ログインして探す",
  searching: "探している…",
  searchUsedUp: ["今日の探せる回数を使い切ったよ。", "URL を貼れば投稿できるで"],
  searchNotFound: ["300万回以下では見つからなかった。", "URL を貼っても投稿できるよ"],
  candidatesLabel: "見つかった動画",
  searchHidden: `再生回数${LIMITS.maxViewCount / 10_000}万回再生は非表示中`,
  postedBadge: "投稿済み",
  postedFavoriteBubble: "お気に入りに登録する？",
  // 投稿済みの曲のカードに乗せたときの吹き出し
  postedCardTip: "投稿を見る",
  searchPostedOther: "ほかの曲を探すなら、言葉を足すか、URL を貼ってね",
  candidatesHeading: "どの動画を投稿する？",
  // 候補のモーダルの閉じるボタンに乗せたときの吹き出し
  candidatesClose: "閉じる",
  // 1万回以上は「N万回」（万未満は切り捨て）、それより少なければ「N,NNN回」
  candidateViews: (count: number) => (count >= 10_000 ? `${Math.floor(count / 10_000).toLocaleString("ja-JP")}万回` : `${count.toLocaleString("ja-JP")}回`),
  candidateChannelLabel: "投稿者",
  candidateViewsLabel: "再生回数",
  candidateSelect: "この動画を選ぶ",
  // 候補のカードに乗せたときの吹き出し
  candidateTip: "選ぶ",
  candidateDecide: "決定",
  candidatesOpen: "選び直す",
  // 候補のモーダルを、動画を選ばずに閉じたあとに出す案内
  candidatesNotChosen: "まだ動画を選んでないよ。",
  candidatesNotChosenReopen: "投稿する動画を選ぶなら「選び直す」",
  // URL の欄は、スマホ幅では下、PC 幅では右に並ぶので、指の向きを変える
  candidatesNotChosenUrl: "動画URLを入力して選ぶなら",
  candidatesNotChosenUrlTail: "から",
  or: "または",
  urlHeading: "YouTubeのURLで投稿するなら",
  youtubeLinkLabel: "探しに行く",
  urlPasteHint: "曲の動画の URL をコピーして貼ってね",
  urlPlaceholder: "https://www.youtube.com/watch?v=...",
  urlInvalid: "YouTube の動画の URL を貼ってね",
  urlPosted: "投稿済みだから投稿できないよ！",
  urlChecking: "動画を確認中…",
  // 未ログインで URL を貼ったとき、入力欄の下に出す
  urlWaitingLogin: "URLは入ったよ！投稿できる曲かは、ログインしたあとに確かめるね",
  urlRetry: "もう一度確かめる",
  urlClear: "URLを消す",
  urlVideoLabel: "投稿する動画",
  submit: "投稿する",
  submitLogin: "ログインして投稿する",
  submitting: "投稿している…",
  duplicate: "もう投稿されてる曲やったよ！この曲をお気に入りしてね",
} as const;


// 投稿詳細画面の文言
export const SONG_DETAIL = {
  oshiPointsLabel: "中毒ポイント",
} as const;

// 通報ボタンと、押したときの確認モーダル
export const REPORT = {
  label: "曲じゃないかも？",
  confirm: "この投稿を通報する？",
  lead: "・曲じゃない動画が投稿されてる\n・投稿した動画がYoutubeで削除・非公開になってる\n・悪口や個人情報など、不適切な投稿されてる\nそんな投稿を見つけたら、下のボタンを押して知らせてね",
  cancel: "やめる",
  submit: "通報する",
  sending: "送っている…",
  done: "通報したよ。知らせてくれてありがとう！",
  tooMany: "通報が続いているよ。1分くらい待って、もう一度ためしてね",
  ownSong: "自分の投稿は通報できないよ",
  reported: "通報済み",
} as const;

// オーナーだけの画面（/owner）
export const OWNER_PAGE = {
  title: "通報で隠れた投稿",
  empty: "隠れた投稿はないよ",
  openVideo: "YouTube で動画を見る",
  restore: "戻す",
  restored: "元に戻したよ",
  remove: "完全に消す",
  removed: "完全に消したよ",
  confirmRemove: "この投稿を完全に消す？",
} as const;

// 開けない URL からホームへ移したときに出すお知らせ。左は URL に載せる合言葉（/?notice=song など。src/lib/notice.ts）
export const NOTICE_MESSAGES = {
  // 見られない投稿。理由（消した・もともと無いなど）の違いは書かない
  song: "この投稿は見られなくなったよ",
  user: "このユーザーは見つからなかったよ",
  // 無い投稿・他人の投稿の編集画面
  edit: "この投稿は編集できないよ",
  page: "そのページは見つからなかったよ",
} as const;
// お知らせを出しておく長さ（ミリ秒）。シェアのリンクから来た人が読み落とさないよう、ほかのメッセージ（4秒）より長くする
export const NOTICE_DURATION_MS = 8000;

// 投稿の削除（aruaru-game と同じ文言）
export const DELETE_POST = {
  confirm: "えぇ〜 消しちゃうの？",
  cancel: "やめる",
  done: "消したよ〜 また投稿してね！",
  irreversible: "消したら元に戻せないよ",
  deleting: "消している…",
} as const;

// 一覧の各行にあるボタンの読み上げ名
export const SONG_ROW_ACTIONS = {
  unfavorite: "お気に入りを外す",
  favorite: "お気に入りに追加",
  edit: "編集",
  remove: "削除",
} as const;

// 投稿の編集画面（/post/edit）の文言
export const POST_EDIT = {
  title: "投稿を編集する",
  videoNote: "動画は変更できないよ",
  submit: "更新",
  submitting: "更新している…",
} as const;

// 一覧（ランキング）の文言
export const RANKING_TEXT = {
  rankSuffix: "位",
  oshiListLabel: "中毒ポイント",
  // 投稿カードの曲名・中毒ポイント・ひとことに乗せたときの吹き出し
  detailTip: "詳細を見る",
  // 投稿カードの投稿者名に乗せたときの吹き出し
  posterTip: "他の投稿を見る",
  oshiFilterLabel: "中毒ポイントで絞り込む",
  // 投稿カードで、センシティブの印が付いた投稿に出す
  sensitiveTag: "#センシティブ",
  empty: "当てはまる曲はまだないで",
  postFirst: "投稿する",
  findSongs: "探そう！",
} as const;

// 曲のページ・投稿者ページのシェア画像（OGP）の文言
export const SHARE_IMAGE = {
  songAlt: `投稿者のひとことと、${APP_NAME}のロゴ`,
  userAlt: `投稿者の名前と「この曲が中毒！？」の文字、${APP_NAME}のロゴ`,
  userNameSuffix: "は",
  userCatch: "この曲が中毒！？",
} as const;
