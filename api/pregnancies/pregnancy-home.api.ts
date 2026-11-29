import type { ApiResponseDTO } from "@/types/common/common.type";
import type { PregnancyHomeDTO } from "@/types/pregnancy/pregnancy-home.type";

export class PregnancyHomeError extends Error {
    constructor(public readonly status: number, message: string) {
        super(message);
    }
}

export async function getPregnancyHomeApi(pregnancyId: string, signal?: AbortSignal): Promise<PregnancyHomeDTO> {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/${encodeURIComponent(pregnancyId)}/home`, {
        credentials: "include", cache: "no-store", signal,
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.success || !body.data) {
        throw new PregnancyHomeError(response.status, typeof body?.detail === "string" ? body.detail : "임신 정보를 불러오지 못했습니다.");
    }
    return (body as ApiResponseDTO<PregnancyHomeDTO>).data!;
}
