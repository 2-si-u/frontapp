import { DAILY_QUOTES, DAILY_QUOTE_RESET_HOUR, KST_UTC_OFFSET_HOUR } from "@/constants/community/dailyQuote";

const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;

// 시각을 "초기화 시각에 날짜가 넘어가는" 시간축으로 옮깁니다. 접속한 기기의 시간대와는 관계없습니다.
const toQuoteTime = (now: number) => now + (KST_UTC_OFFSET_HOUR - DAILY_QUOTE_RESET_HOUR) * HOUR_MS;

export const getDailyQuote = (now: number) =>
    DAILY_QUOTES[Math.floor(toQuoteTime(now) / DAY_MS) % DAILY_QUOTES.length];

// 다음 초기화 시각까지 남은 시간(ms)입니다.
export const getMsUntilNextQuote = (now: number) => DAY_MS - (toQuoteTime(now) % DAY_MS);
