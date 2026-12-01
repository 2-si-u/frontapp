const KST = "Asia/Seoul";
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;
const DAY_MS = 86_400_000;

export const WEEKDAY_LABELS = WEEKDAYS;

const pad = (value: number) => String(value).padStart(2, "0");

export const toDateKey = (year: number, month: number, day: number): string => `${year}-${pad(month)}-${pad(day)}`;

export const parseDateKey = (key: string) => {
    const [year, month, day] = key.split("-").map(Number);
    return { year, month, day };
};

// 오늘 날짜(한국 시간)를 YYYY-MM-DD 로 돌려줍니다.
export const getTodayKey = (): string => new Date().toLocaleDateString("sv-SE", { timeZone: KST });

// ISO 일시를 한국 시간 기준 YYYY-MM-DD 로 바꿉니다.
export const kstDateKey = (iso: string): string => new Date(iso).toLocaleDateString("sv-SE", { timeZone: KST });

// "오후 2:00"
export const formatTimeLabel = (iso: string): string =>
    new Intl.DateTimeFormat("ko-KR", { timeZone: KST, hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso));

// 폼의 시간 선택값(HH:mm)
export const kstTimeValue = (iso: string): string => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: KST, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
    const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
    return `${pick("hour")}:${pick("minute")}`;
};

export const toKstIso = (dateKey: string, time: string): string => `${dateKey}T${time}:00+09:00`;

export const weekdayOf = (dateKey: string): number => {
    const { year, month, day } = parseDateKey(dateKey);
    return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

// "11월 18일 (수)"
export const formatDayTitle = (dateKey: string): string => {
    const { month, day } = parseDateKey(dateKey);
    return `${month}월 ${day}일 (${WEEKDAYS[weekdayOf(dateKey)]})`;
};

export const diffDays = (fromKey: string, toKey: string): number => {
    const from = parseDateKey(fromKey);
    const to = parseDateKey(toKey);
    return Math.round((Date.UTC(to.year, to.month - 1, to.day) - Date.UTC(from.year, from.month - 1, from.day)) / DAY_MS);
};

// 기준일(asOfDate)의 임신 주수를 기준으로 특정 날짜의 "임신 24주 3일"을 계산합니다. 임신 전이면 null.
export const formatGestation = (weeks: number, days: number, asOfDate: string, targetKey: string): string | null => {
    const total = weeks * 7 + days + diffDays(asOfDate, targetKey);
    if (total < 0) return null;
    return `임신 ${Math.floor(total / 7)}주 ${total % 7}일`;
};

export interface CalendarCell {
    key: string;
    day: number;
    inMonth: boolean;
}

// 일요일 시작 달력 칸을 만듭니다. 앞뒤는 이웃 달의 날짜로 채웁니다.
export const buildMonthCells = (year: number, month: number): CalendarCell[] => {
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const total = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: total }, (_, index) => {
        const date = new Date(Date.UTC(year, month - 1, 1 - firstWeekday + index));
        const cellYear = date.getUTCFullYear();
        const cellMonth = date.getUTCMonth() + 1;
        const day = date.getUTCDate();
        return { key: toDateKey(cellYear, cellMonth, day), day, inMonth: cellMonth === month };
    });
};

export const shiftMonth = (year: number, month: number, delta: number) => {
    const date = new Date(Date.UTC(year, month - 1 + delta, 1));
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
};

export interface TimeOption {
    value: string;
    label: string;
}

export const formatTimeOption = (value: string): TimeOption => {
    const [hour, minute] = value.split(":").map(Number);
    const period = hour < 12 ? "오전" : "오후";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return { value, label: `${period} ${hour12}:${pad(minute)}` };
};

// 30분 간격 시간 선택지
export const TIME_OPTIONS: TimeOption[] = Array.from({ length: 48 }, (_, index) =>
    formatTimeOption(`${pad(Math.floor(index / 2))}:${index % 2 === 0 ? "00" : "30"}`),
);

// 일시가 현재 시각 이전인지 확인합니다(서버도 과거 일정은 거부합니다).
export const isPastTime = (iso: string): boolean => new Date(iso).getTime() <= Date.now();

// 백엔드 PregSymptomType 값을 화면 표시용 한글로 바꿉니다.
const SYMPTOM_LABELS: Record<string, string> = {
    MORNING_SICKNESS: "입덧",
    HEADACHE: "두통",
    ABDOMINAL_PAIN: "복통",
    BACK_PAIN: "허리 통증",
    EDEMA: "부종",
    FATIGUE: "피로감",
    DIZZINESS: "어지러움",
    HEARTBURN: "속쓰림",
    FETAL_MOVEMENT_CHANGE: "태동 변화",
    SLEEP_PROBLEM: "수면 문제",
    ETC: "기타",
};

export const formatSymptoms = (symptoms: string[]): string =>
    symptoms.map((symptom) => SYMPTOM_LABELS[symptom] ?? symptom).join(", ") || "증상 기록";
