// 백엔드 PregRecordCondition / PregSymptomType 값 그대로입니다.
export type SymptomCondition = "VERY_GOOD" | "GOOD" | "NORMAL" | "BAD" | "VERY_BAD";

export type SymptomType =
    | "MORNING_SICKNESS"
    | "HEADACHE"
    | "ABDOMINAL_PAIN"
    | "BACK_PAIN"
    | "EDEMA"
    | "FATIGUE"
    | "DIZZINESS"
    | "HEARTBURN"
    | "FETAL_MOVEMENT_CHANGE"
    | "SLEEP_PROBLEM"
    | "ETC";

// 증상 한 건 (강도 정보가 없는 과거 기록은 intensity가 null)
export interface SymptomItemDTO {
    type: SymptomType;
    intensity: number | null;
}

// 증상 기록 한 건 (오늘의 기록 / 최근 기록 공통)
export interface SymptomRecordResponseDTO {
    id: number;
    record_date: string; // YYYY-MM-DD (한국 시간)
    condition: SymptomCondition;
    symptoms: SymptomItemDTO[];
    memo: string | null;
}

// GET /pregnancies/{id}/symptoms/today
export interface SymptomTodayResponseDTO {
    today: string;
    record: SymptomRecordResponseDTO | null;
    recent_records: SymptomRecordResponseDTO[];
    writable: boolean;
}

// 증상 목록의 한 줄 (GET /pregnancies/{id}/symptoms)
export interface SymptomListItemDTO {
    id: number;
    record_date: string; // YYYY-MM-DD (한국 시간)
    condition: SymptomCondition;
    symptoms: SymptomItemDTO[];
    memo: string | null;
    average_intensity: number | null; // 선택한 증상 강도의 평균 (증상이 없으면 null)
}

export interface SymptomListResponseDTO {
    items: SymptomListItemDTO[];
    total_count: number;
    offset: number;
    limit: number;
    has_more: boolean;
}

// 증상 횟수 (자주 나타난 증상 / 이번 주 반복 증상)
export interface SymptomTopDTO {
    type: SymptomType;
    count: number;
}

// GET /pregnancies/{id}/symptoms/summary
export interface SymptomSummaryResponseDTO {
    year: number;
    month: number;
    recorded_days: number;
    average_condition: SymptomCondition | null;
    average_intensity: number | null;
    top_symptoms: SymptomTopDTO[];
    condition_distribution: Record<SymptomCondition, number>;
}

export interface SymptomWeekDayDTO {
    date: string;
    record_id: number | null;
    condition: SymptomCondition | null;
}

export interface SymptomNeighborDTO {
    id: number;
    record_date: string;
    condition: SymptomCondition;
    symptoms: SymptomType[];
}

// GET /pregnancies/{id}/symptoms/{recordId}
export interface SymptomDetailResponseDTO {
    id: number;
    record_date: string;
    recorded_at: string; // ISO 일시 (기록한 시각)
    condition: SymptomCondition;
    symptoms: SymptomItemDTO[];
    memo: string | null;
    writable: boolean;
    week: SymptomWeekDayDTO[];
    previous: SymptomNeighborDTO | null;
    next: SymptomNeighborDTO | null;
    week_top_symptom: SymptomTopDTO | null;
}

// PUT /pregnancies/{id}/symptoms/today
export interface SymptomTodaySaveDTO {
    condition: SymptomCondition;
    symptoms: SymptomType[];
    intensities: Partial<Record<SymptomType, number>>;
    memo: string | null;
}
