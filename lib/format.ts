const pad = (value: number) => String(value).padStart(2, "0");

// "26년 12월 5일" 형식의 날짜입니다.
export const formatKoreanDate = (iso: string): string => {
    const date = new Date(iso);
    return `${pad(date.getFullYear() % 100)}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
};

// 작성 시각을 상대 시간으로 표시합니다. 24시간 이상은 "N일 전", 7일을 넘기면 "26년 12월 5일" 형식입니다.
export const formatRelativeTime = (iso: string, now: number = Date.now()): string => {
    const minutes = Math.floor(Math.max(0, now - Date.parse(iso)) / 60_000);
    if (minutes < 1) return "방금 전";
    if (minutes < 60) return `${minutes}분 전`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}시간 전`;

    const days = Math.floor(hours / 24);
    if (days <= 7) return `${days}일 전`;

    return formatKoreanDate(iso);
};

// "2026-12-05", "2026.12.05", ISO 문자열을 "2026년 12월 05일" 형식으로 표시합니다. 날짜가 아니면 그대로 돌려줍니다.
export const formatFullDate = (value: string): string => {
    const match = /^(\d{4})[-.](\d{1,2})[-.](\d{1,2})/.exec(value);
    if (!match) return value;
    const [, year, month, day] = match;
    return `${year}년 ${month.padStart(2, "0")}월 ${day.padStart(2, "0")}일`;
};

export const formatPrice = (price: number): string => `${price.toLocaleString("ko-KR")}원`;

// 좋아요·댓글 수는 999를 넘으면 "999+" 로 줄여 표시합니다.
export const formatCount = (count: number): string => (count > 999 ? "999+" : String(count));
