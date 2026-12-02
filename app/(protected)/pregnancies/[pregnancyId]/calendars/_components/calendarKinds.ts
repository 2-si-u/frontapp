import type { CalenderFilter } from "@/types/calender/calender.type";

export type CalendarKind = Exclude<CalenderFilter, "all">;

// 캘린더의 세 가지 기록 종류별 색 클래스입니다. 색은 globals.css 의 토큰만 사용합니다.
export const CALENDAR_KINDS: Record<
    CalendarKind,
    { label: string; dot: string; bar: string; cellBg: string; chip: string }
> = {
    schedule: {
        label: "일정",
        dot: "bg-sub-2",
        bar: "border-sub-2",
        cellBg: "bg-promo-bg",
        chip: "bg-promo-bg text-promo-link",
    },
    record: {
        label: "진료기록",
        dot: "bg-brand",
        bar: "border-brand",
        cellBg: "bg-brand-subtle",
        chip: "bg-brand-subtle text-brand-text",
    },
    symptom: {
        label: "증상일지",
        dot: "bg-cat-health",
        bar: "border-cat-health",
        cellBg: "bg-cat-health/15",
        chip: "bg-cat-health/15 text-warning",
    },
};

export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text";
