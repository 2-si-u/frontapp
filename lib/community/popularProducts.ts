import { KST_UTC_OFFSET_HOUR } from "@/constants/community/dailyQuote";
import { POPULAR_REFRESH_HOUR } from "@/constants/community/feed";

const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;

// 시각을 "09:00(KST)에 날짜가 넘어가는" 시간축으로 옮깁니다. 접속한 기기의 시간대와는 관계없습니다.
const toPopularTime = (now: number) => now + (KST_UTC_OFFSET_HOUR - POPULAR_REFRESH_HOUR) * HOUR_MS;

// 다음 09:00(KST)까지 남은 시간(ms)입니다.
export const getMsUntilNextPopularRefresh = (now: number) => DAY_MS - (toPopularTime(now) % DAY_MS);

// 해당 시각에 받은 목록의 기준일입니다. 09:00(KST) 전에는 어제 09:00 기준 목록입니다.
export const getPopularBaseDayLabel = (fetchedAt: number) =>
    new Date(fetchedAt + KST_UTC_OFFSET_HOUR * HOUR_MS).getUTCHours() < POPULAR_REFRESH_HOUR ? "어제" : "오늘";
