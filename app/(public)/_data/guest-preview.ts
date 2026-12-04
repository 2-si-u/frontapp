import type { MainJourneyDTO, MainMonthScheduleDTO, MainPostCard } from "@/types/main/main.type";

// 비로그인 방문자에게 서비스 기능을 보여주기 위한 예시(더미) 데이터입니다. 값은 메인 페이지 시안과 같습니다.
// 실제 회원 정보가 아니므로, 회원 전용 항목을 누르면 로그인 안내를 띄웁니다.
export const PREVIEW_JOURNEY: MainJourneyDTO = {
    pregnancy_id: 0,
    gestational_weeks: 28,
    gestational_days: 4,
    due_date: "2027-03-14",
};

export const PREVIEW_MONTH_SCHEDULE: MainMonthScheduleDTO = {
    total_count: 3,
    items: [
        { id: 1, source: "calendar", title: "초음파 검사", scheduled_at: "2026-11-21T10:00:00+09:00" },
        { id: 2, source: "calendar", title: "병원 진료", scheduled_at: "2026-11-27T10:00:00+09:00" },
        { id: 3, source: "calendar", title: "심리 상담", scheduled_at: "2026-11-29T10:00:00+09:00" },
    ],
};

export const PREVIEW_POSTS: MainPostCard[] = [1, 2, 3].map((number) => ({
    id: number,
    category: "living",
    category_label: "일상 탭",
    title: "우리 아이가 이뻐요. 이뻐도 너무 이쁜 거 아니에요?",
    author_name: "아이맘",
    thumbnail_url: `/assets/images/main/preview-post-${number}.png`,
}));
