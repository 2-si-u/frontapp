import type { ApiResponseDTO } from "@/types/common/common.type";
import type { MainPageDTO } from "@/types/main/main.type";

// 메인 페이지 조회. 로그인 쿠키가 있으면 본인의 임신 여정·일정이 함께 옵니다.
export const getMainPageApi = async (signal?: AbortSignal): Promise<MainPageDTO> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/main`, {
        credentials: "include",
        cache: "no-store",
        signal,
    });
    if (!response.ok) throw new Error(`메인 페이지 조회 실패: ${response.status}`);
    const body: ApiResponseDTO<MainPageDTO> = await response.json();
    if (!body.success || !body.data) throw new Error(body.message || "메인 페이지 정보를 불러오지 못했습니다.");
    return body.data;
};
