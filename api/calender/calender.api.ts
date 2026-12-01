import type { ApiResponseDTO } from "@/types/common/common.type";
import type {
    CalenderDayResponseDTO,
    CalenderMonthResponseDTO,
    CalenderScheduleCreateDTO,
    CalenderScheduleResponseDTO,
    CalenderScheduleUpdateDTO,
} from "@/types/calender/calender.type";

export class CalenderApiError extends Error {
    constructor(public readonly status: number, message: string) {
        super(message);
    }
}

// HTTPException의 detail은 문자열, 422 검증 오류는 배열입니다.
const extractMessage = (error: unknown, fallback: string): string => {
    const detail = (error as { detail?: unknown } | null)?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
        const msg = (detail[0] as { msg?: unknown } | undefined)?.msg;
        if (typeof msg === "string") return msg.replace(/^Value error, /, "");
    }
    return fallback;
};

const request = async <T>(path: string, init: RequestInit, fallback: string): Promise<T> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/${path}`, {
        credentials: "include",
        cache: "no-store",
        ...init,
    });
    const body = await response.json().catch(() => null);

    if (!response.ok || !body?.success) {
        throw new CalenderApiError(response.status, extractMessage(body, fallback));
    }

    return (body as ApiResponseDTO<T>).data as T;
};

const jsonInit = (method: string, dto: unknown): RequestInit => ({
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dto),
});

// 월별 조회: 일정 목록 + 진료 기록/증상 일지가 있는 날짜
export const getCalenderMonthApi = (
    pregnancyId: string,
    year: number,
    month: number,
    signal?: AbortSignal,
): Promise<CalenderMonthResponseDTO> =>
    request(
        `${encodeURIComponent(pregnancyId)}/calenders?year=${year}&month=${month}`,
        { method: "GET", signal },
        "캘린더를 불러오지 못했습니다.",
    );

// 날짜별 상세: 일정 + 진료 기록 + 증상 일지 (date: YYYY-MM-DD)
export const getCalenderDayApi = (
    pregnancyId: string,
    date: string,
    signal?: AbortSignal,
): Promise<CalenderDayResponseDTO> =>
    request(
        `${encodeURIComponent(pregnancyId)}/calenders/day?date=${encodeURIComponent(date)}`,
        { method: "GET", signal },
        "날짜별 일정을 불러오지 못했습니다.",
    );

export const createCalenderScheduleApi = (
    pregnancyId: string,
    dto: CalenderScheduleCreateDTO,
): Promise<CalenderScheduleResponseDTO> =>
    request(
        `${encodeURIComponent(pregnancyId)}/calenders/schedules`,
        jsonInit("POST", dto),
        "일정 등록에 실패했습니다.",
    );

export const updateCalenderScheduleApi = (
    pregnancyId: string,
    scheduleId: number,
    dto: CalenderScheduleUpdateDTO,
): Promise<CalenderScheduleResponseDTO> =>
    request(
        `${encodeURIComponent(pregnancyId)}/calenders/schedules/${scheduleId}`,
        jsonInit("PATCH", dto),
        "일정 수정에 실패했습니다.",
    );

export const deleteCalenderScheduleApi = (pregnancyId: string, scheduleId: number): Promise<null> =>
    request(
        `${encodeURIComponent(pregnancyId)}/calenders/schedules/${scheduleId}`,
        { method: "DELETE" },
        "일정 삭제에 실패했습니다.",
    );
