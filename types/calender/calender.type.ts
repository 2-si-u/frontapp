// 백엔드 app/schema/calender_schema.py 와 맞춘 타입입니다.

export interface CalenderScheduleResponseDTO {
    id: number;
    calender_id: number | null;
    reservation_id?: number | null;
    doctor_name?: string | null;
    doctor_hospital?: string | null;
    created_by_mother?: boolean | null;
    version?: number | null;
    calender_schedule_time: string;
    calender_schedule_title: string;
    calender_schedule_memo: string | null;
    calender_place: string | null;
    calender_push: boolean;
}

export interface CalenderScheduleCreateDTO {
    doctor_id?: number | null;
    calender_schedule_time: string;
    calender_schedule_title: string;
    calender_schedule_memo: string | null;
    calender_place: string | null;
    calender_push: boolean;
}

// 보낸 필드만 수정됩니다. 시간은 바뀐 경우에만 보내야 합니다(과거 시간 검증 때문).
export type CalenderScheduleUpdateDTO = Partial<Omit<CalenderScheduleCreateDTO, "doctor_id">>;

export interface CalenderPrenatalRecordDTO {
    id: number;
    pren_record_title: string;
}

export interface CalenderSymptomRecordDTO {
    id: number;
    symptoms: string[];
}

export interface CalenderDayResponseDTO {
    date: string;
    schedules: CalenderScheduleResponseDTO[];
    prenatal_records: CalenderPrenatalRecordDTO[];
    symptom_records: CalenderSymptomRecordDTO[];
}

export interface CalenderMonthResponseDTO {
    year: number;
    month: number;
    schedules: CalenderScheduleResponseDTO[];
    prenatal_records: (CalenderPrenatalRecordDTO & { date: string })[];
    symptom_records: (CalenderSymptomRecordDTO & { date: string })[];
}

export type CalenderFilter = "all" | "schedule" | "record" | "symptom";
