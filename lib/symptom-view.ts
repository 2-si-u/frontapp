import { formatDayTitle, parseDateKey, weekdayOf } from "@/lib/calender";
import { getSymptomLabel } from "@/lib/symptom";
import type { SymptomCondition, SymptomType } from "@/types/symptom/symptom.type";

// 증상 목록·상세 화면 전용 표시 도우미입니다. (작성 화면 도우미는 lib/symptom.ts)

export const LIST_PAGE_SIZE = 6; // 증상 목록에서 한 번에 불러오는 기록 수 ("이전 기록 더보기"로 이어서 불러옴)

// 컨디션 좋음 -> 나쁨 순서
export const CONDITION_ORDER: SymptomCondition[] = ["VERY_GOOD", "GOOD", "NORMAL", "BAD", "VERY_BAD"];

// "5단계 중 3단계"
export const getConditionStep = (condition: SymptomCondition): number => CONDITION_ORDER.indexOf(condition) + 1;

// 상세 화면 컨디션 설명 문구. 디자인 이미지에서 확인된 "보통"만 있고, 나머지 단계는 문구가 정해지지 않아 비워 둡니다.
export const CONDITION_DESCRIPTIONS: Partial<Record<SymptomCondition, string>> = {
    NORMAL: "평소와 비슷했지만 조금 지쳤어요",
};

// 상세 화면의 강도 표기 ("3 / 5 · 중간"). 디자인 이미지에서 3은 "중간", 4는 "심함"입니다.
export const DETAIL_INTENSITY_LABELS: Record<number, string> = {
    1: "매우 약함",
    2: "약함",
    3: "중간",
    4: "심함",
    5: "매우 심함",
};

// 증상 목록 기간 선택 (days가 null이면 전체 기간)
export const PERIOD_OPTIONS: { value: string; label: string; days: number | null }[] = [
    { value: "7", label: "최근 7일", days: 7 },
    { value: "30", label: "최근 30일", days: 30 },
    { value: "90", label: "최근 90일", days: 90 },
    { value: "all", label: "전체", days: null },
];

export const DEFAULT_PERIOD_VALUE = "30";

const WEEKDAY_SHORT = ["일", "월", "화", "수", "목", "금", "토"] as const;
const WEEKDAY_FULL = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"] as const;

const pad = (value: number) => String(value).padStart(2, "0");

// "2026-11-24" -> "11월 24일"
export const formatShortDate = (dateKey: string): string => {
    const { month, day } = parseDateKey(dateKey);
    return `${pad(month)}월 ${pad(day)}일`;
};

// "2026-11-24" -> "화요일"
export const formatWeekdayFull = (dateKey: string): string => WEEKDAY_FULL[weekdayOf(dateKey)];

// "2026-11-24" -> "화"
export const formatWeekdayShort = (dateKey: string): string => WEEKDAY_SHORT[weekdayOf(dateKey)];

// "2026-11-24" -> "11월 24일 (화)"
export const formatDateWithWeekday = formatDayTitle;

// 반올림(0.5는 올림). 막대 칸 수와 "3 / 5" 표기에 씁니다.
export const roundHalfUp = (value: number): number => Math.floor(value + 0.5);

// 받침 유무에 따라 "이/가"를 붙입니다. (두통 -> 두통이, 부종 -> 부종이, 태동 변화 -> 태동 변화가)
export const withSubjectParticle = (word: string): string => {
    const last = word.charCodeAt(word.length - 1);
    const hasBatchim = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 !== 0;
    return `${word}${hasBatchim ? "이" : "가"}`;
};

// 월 요약 TIP 문구: 가장 자주 나타난 증상 기준
export const getMonthTip = (topSymptom: SymptomType | null) => {
    if (topSymptom === null) {
        return {
            title: "첫 증상을 기록해 보세요",
            body: "입덧, 피로감처럼 작은 변화도 괜찮아요. 기록이 쌓이면 자주 나타나는 증상과 도움이 되는 건강 정보를 알려드려요.",
            linkLabel: "증상 기록 가이드 보기",
        };
    }
    // "짧은 낮잠과 충분한 수분 섭취" 문구는 디자인 이미지에서 피로감에 대해서만 확인되어, 다른 증상에는 쓰지 않습니다.
    const advice = topSymptom === "FATIGUE" ? " 짧은 낮잠과 충분한 수분 섭취가 도움이 될 수 있어요." : "";
    return {
        title: `${withSubjectParticle(getSymptomLabel(topSymptom))} 자주 기록되고 있어요`,
        body: `이번 달 가장 많이 나타난 증상이에요.${advice} 계속된다면 다음 진료 때 의료진과 상담해 보세요.`,
        linkLabel: "관련 건강 정보 보기",
    };
};

// 월 요약·TIP의 "가이드/건강 정보" 링크 도착 페이지. 디자인 이미지에는 도착지가 없어, 기존 임신 가이드 페이지로 연결합니다.
export const HEALTH_GUIDE_HREF = "/pregnancy-guide";
