const format = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

// 日本時間の日付（YYYY-MM-DD）。1人1日の回数は、日本時間の0時に元に戻る
export const japanDay = (now: Date) => format.format(now);
