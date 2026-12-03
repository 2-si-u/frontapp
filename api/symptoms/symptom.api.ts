import type { ApiResponseDTO } from "@/types/common/common.type";
import type {
    SymptomDetailResponseDTO,
    SymptomListResponseDTO,
    SymptomRecordResponseDTO,
    SymptomSummaryResponseDTO,
    SymptomTodayResponseDTO,
    SymptomTodaySaveDTO,
    SymptomType,
} from "@/types/symptom/symptom.type";

export class SymptomApiError extends Error {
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

// subPath: "/symptoms" 뒤에 붙는 경로 (예: "/today", "/12", "?limit=6")
const request = async <T>(pregnancyId: string, init: RequestInit, fallback: string, subPath = "/today"): Promise<T> => {
    const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/${encodeURIComponent(pregnancyId)}/symptoms${subPath}`,
        { credentials: "include", cache: "no-store", ...init },
    );
    const body = await response.json().catch(() => null);

    if (!response.ok || !body?.success) {
        throw new SymptomApiError(response.status, extractMessage(body, fallback));
    }

    return (body as ApiResponseDTO<T>).data as T;
};

// 오늘의 증상 기록 + 최근 증상 기록 조회
export const getSymptomTodayApi = (pregnancyId: string, signal?: AbortSignal): Promise<SymptomTodayResponseDTO> =>
    request(pregnancyId, { method: "GET", signal }, "증상 기록을 불러오지 못했습니다.");

// 오늘의 증상 기록 저장 (오늘 기록이 있으면 수정, 없으면 등록)
export const saveSymptomTodayApi = (
    pregnancyId: string,
    dto: SymptomTodaySaveDTO,
): Promise<SymptomRecordResponseDTO> =>
    request(
        pregnancyId,
        { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dto) },
        "증상 기록 저장에 실패했습니다.",
    );

// 증상 목록 한 페이지 (period_days가 없으면 전체 기간, symptoms는 선택한 증상 중 하나라도 가진 기록)
export const getSymptomListApi = (
    pregnancyId: string,
    params: { periodDays: number | null; symptoms: SymptomType[]; offset: number; limit: number },
    signal?: AbortSignal,
): Promise<SymptomListResponseDTO> => {
    const query = new URLSearchParams({ offset: String(params.offset), limit: String(params.limit) });
    if (params.periodDays !== null) query.set("period_days", String(params.periodDays));
    params.symptoms.forEach((symptom) => query.append("symptoms", symptom));
    return request(pregnancyId, { method: "GET", signal }, "증상 목록을 불러오지 못했습니다.", `?${query.toString()}`);
};

// 월 증상 요약 (기본: 이번 달)
export const getSymptomSummaryApi = (pregnancyId: string, signal?: AbortSignal): Promise<SymptomSummaryResponseDTO> =>
    request(pregnancyId, { method: "GET", signal }, "월 증상 요약을 불러오지 못했습니다.", "/summary");

// 증상 기록 상세
export const getSymptomDetailApi = (
    pregnancyId: string,
    recordId: string,
    signal?: AbortSignal,
): Promise<SymptomDetailResponseDTO> =>
    request(pregnancyId, { method: "GET", signal }, "증상 기록을 불러오지 못했습니다.", `/${encodeURIComponent(recordId)}`);

// 증상 기록 삭제
export const deleteSymptomRecordApi = (pregnancyId: string, recordId: number): Promise<null> =>
    request(pregnancyId, { method: "DELETE" }, "증상 기록 삭제에 실패했습니다.", `/${recordId}`);
