"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { myPageRequest, type MyDashboardData } from "@/api/user/my-page.api";
import useAuthStore from "@/stores/useAuthStore";

// 지금 보고 있는 임신이 "내가 보호자로 연결된 산모"의 것인지 확인합니다.
// 연결 목록을 확인하기 전에는 canWrite와 readOnly가 모두 false라서, 보호자에게 편집 버튼이 잠깐 보이지 않습니다.
// 화면 표시만 제어합니다. 실제 조회·수정 권한은 백엔드에서 검사해야 합니다.
export default function useGuardianView() {
    const { pregnancyId } = useParams<{ pregnancyId: string }>();
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    const query = useQuery({
        queryKey: ["my-dashboard", "guardian-view", sessionVersion, userId],
        queryFn: ({ signal }) => myPageRequest<MyDashboardData>("/users/me/dashboard", { signal }),
        enabled: userId !== undefined || sessionVersion === 0,
        retry: false,
    });
    const link = query.data?.linked.find((item) => String(item.pregnancy.id) === pregnancyId);

    return {
        readOnly: link !== undefined,
        canWrite: query.isSuccess && link === undefined,
        isPending: query.isPending,
        motherName: link?.name ?? null,
        hasOwnPregnancy: query.data?.pregnancies.some((item) => item.active) ?? false,
    };
}
