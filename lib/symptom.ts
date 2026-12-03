import type { SymptomCondition, SymptomType } from "@/types/symptom/symptom.type";

export const MEMO_MAX_LENGTH = 300;
export const DEFAULT_INTENSITY = 3;

// STEP 1: 컨디션 5단계. 아이콘은 디자인 이미지에서 가져온 이모지 이미지입니다(문자 이모지는 폰트마다 모양이 달라 쓰지 않습니다).
export const CONDITION_OPTIONS: { value: SymptomCondition; label: string; image: string }[] = [
    { value: "VERY_GOOD", label: "매우 좋음", image: "/assets/images/symptom/condition-very-good.png" },
    { value: "GOOD", label: "좋음", image: "/assets/images/symptom/condition-good.png" },
    { value: "NORMAL", label: "보통", image: "/assets/images/symptom/condition-normal.png" },
    { value: "BAD", label: "나쁨", image: "/assets/images/symptom/condition-bad.png" },
    { value: "VERY_BAD", label: "매우 나쁨", image: "/assets/images/symptom/condition-very-bad.png" },
];

export const getConditionOption = (value: SymptomCondition) =>
    CONDITION_OPTIONS.find((option) => option.value === value) ?? CONDITION_OPTIONS[2];

// STEP 2: 증상 종류 (이미지 순서)
export const SYMPTOM_OPTIONS: { value: SymptomType; label: string }[] = [
    { value: "MORNING_SICKNESS", label: "입덧" },
    { value: "HEADACHE", label: "두통" },
    { value: "ABDOMINAL_PAIN", label: "복통" },
    { value: "BACK_PAIN", label: "허리 통증" },
    { value: "EDEMA", label: "부종" },
    { value: "FATIGUE", label: "피로감" },
    { value: "DIZZINESS", label: "어지러움" },
    { value: "HEARTBURN", label: "속쓰림" },
    { value: "FETAL_MOVEMENT_CHANGE", label: "태동 변화" },
    { value: "SLEEP_PROBLEM", label: "수면 문제" },
    { value: "ETC", label: "기타" },
];

export const getSymptomLabel = (value: SymptomType): string =>
    SYMPTOM_OPTIONS.find((option) => option.value === value)?.label ?? value;

// STEP 3: 강도 1~5
export const INTENSITY_LEVELS: { level: number; label: string; short: string }[] = [
    { level: 1, label: "매우 약함", short: "매우 약함" },
    { level: 2, label: "약함", short: "약함" },
    { level: 3, label: "보통", short: "보통" },
    { level: 4, label: "심함", short: "심함" },
    { level: 5, label: "매우 심함", short: "매우 심함" },
];

// "2026-11-18" -> "11월 18일"
export const formatMonthDay = (dateKey: string): string => {
    const [, month, day] = dateKey.split("-").map(Number);
    return `${month}월 ${day}일`;
};
