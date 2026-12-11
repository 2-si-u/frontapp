"use client";

import { useQuery } from "@tanstack/react-query";
import { getPregnancyHomeApi } from "@/api/pregnancies/pregnancy-home.api";
import useAuthStore from "@/stores/useAuthStore";

// 임신 홈 정보를 조회합니다. 임신 홈 화면과 같은 쿼리 키를 써서 캐시를 공유합니다.
// ended: 종료된 임신 여부. 홈 정보를 불러오기 전에는 false라서 isPending도 함께 확인하세요.
export default function usePregnancyHome(pregnancyId: string) {
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    const validId = /^\d+$/.test(pregnancyId) && Number(pregnancyId) > 0;
    const query = useQuery({
        queryKey: ["pregnancy-home", sessionVersion, userId, pregnancyId],
        queryFn: ({ signal }) => getPregnancyHomeApi(pregnancyId, signal),
        enabled: validId && (userId !== undefined || sessionVersion === 0),
        retry: false,
    });

    return {
        home: query.data,
        isPending: query.isPending,
        ended: query.data !== undefined && query.data.pregnancy_status !== "PREBIRTH",
    };
}
