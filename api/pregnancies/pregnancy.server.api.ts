import { cookies } from "next/headers";
import type { MyDashboardData } from "@/api/user/my-page.api";
import { defaultMotherPregnancyId } from "@/lib/pregnancy/default-mother";
import type { ApiResponseDTO } from "@/types/common/common.type";
import type { FetusVO, PregnancyVO } from "@/types/pregnancy/pregnancy.type";
import type { PregnancyHomeDTO } from "@/types/pregnancy/pregnancy-home.type";

// 서버 컴포넌트에서 현재 임신 정보를 조회합니다.
// 서버에서 보내는 요청에는 브라우저가 쿠키를 붙여 주지 않으므로, 받은 쿠키를 그대로 백엔드에 전달합니다.
// 조회에 실패하면 null을 돌려주어 호출하는 쪽이 화면을 그대로 보여줄 수 있게 합니다.
export const getCurrentPregnancyServer = async (): Promise<PregnancyVO | null> => {
    try {
        const cookieStore = await cookies();
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/current`, {
            method: "GET",
            headers: { Cookie: cookieStore.toString() },
            cache: "no-store",
        });
        if (!response.ok) return null;

        const result: ApiResponseDTO<PregnancyVO | null> = await response.json();
        return result.data ?? null;
    } catch {
        return null;
    }
};

// 내 임신 정보가 없는 보호자에게 먼저 보여 줄 산모의 임신 ID를 조회합니다. 없거나 조회에 실패하면 null입니다.
export const getDefaultMotherPregnancyIdServer = async (): Promise<number | null> => {
    try {
        const cookieStore = await cookies();
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users/me/dashboard`, {
            method: "GET",
            headers: { Cookie: cookieStore.toString() },
            cache: "no-store",
        });
        if (!response.ok) return null;

        const result: ApiResponseDTO<MyDashboardData> = await response.json();
        return result.data ? defaultMotherPregnancyId(result.data) : null;
    } catch {
        return null;
    }
};

// 서버 컴포넌트에서 해당 임신의 태아 목록을 조회합니다. 홈 요약 API(/home)의 fetuses를 사용합니다.
export const getPregnancyFetusesServer = async (pregnancyId: number | string): Promise<FetusVO[] | null> => {
    try {
        const cookieStore = await cookies();
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/${encodeURIComponent(String(pregnancyId))}/home`,
            {
                method: "GET",
                headers: { Cookie: cookieStore.toString() },
                cache: "no-store",
            },
        );
        if (!response.ok) return null;

        const result: ApiResponseDTO<PregnancyHomeDTO> = await response.json();
        return result.data?.fetuses ?? null;
    } catch {
        return null;
    }
};
