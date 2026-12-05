import type { CalenderFilter } from "@/types/calender/calender.type";

export type CalendarKind = Exclude<CalenderFilter, "all">;

// 캘린더의 세 가지 기록 종류별 색 클래스입니다. 색은 globals.css 의 토큰만 사용합니다.
export const CALENDAR_KINDS: Record<
    CalendarKind,
    { label: string; dot: string; bar: string; cellBg: string; chip: string }
> = {
    schedule: {
        label: "일정",
        dot: "bg-cal-schedule",
        bar: "border-cal-schedule",
        cellBg: "bg-cal-schedule-bg",
        chip: "bg-surface text-cal-schedule",
    },
    record: {
        label: "진료기록",
        dot: "bg-cal-record",
        bar: "border-cal-record",
        cellBg: "bg-cal-record-bg",
        chip: "bg-surface text-cal-record",
    },
    symptom: {
        label: "증상일지",
        dot: "bg-cal-symptom",
        bar: "border-cal-symptom",
        cellBg: "bg-cal-symptom-bg",
        chip: "bg-surface text-cal-symptom",
    },
};

export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text";
