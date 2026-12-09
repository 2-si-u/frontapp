"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentPregnancyApi } from "@/api/pregnancies/pregnancy.api";
import { myPageRequest, type MyDashboardData } from "@/api/user/my-page.api";
import { defaultMotherPregnancyId } from "@/lib/pregnancy/default-mother";

// 이미 등록된 임신 정보가 있으면 /pregnancies/[pregnancyId]로 이동시킵니다. 화면에는 아무것도 그리지 않습니다.
// 임신 정보가 없고 toLinkedMother가 true면, 보호자로 연결된 기본 산모의 읽기 전용 화면으로 보냅니다.
// replace로 이동하므로 뒤로가기로 이 화면에 다시 돌아오지 않습니다.
export default function ExistingPregnancyRedirect({ toLinkedMother = true }: { toLinkedMother?: boolean }) {
    const router = useRouter();

    useEffect(() => {
        let cancelled = false;

        const findTargetId = async () => {
            const result = await getCurrentPregnancyApi();
            if (result.data) return result.data.id;
            if (!toLinkedMother) return null;

            const dashboard = await myPageRequest<MyDashboardData>("/users/me/dashboard");
            return defaultMotherPregnancyId(dashboard);
        };

        const redirectIfRegistered = () => {
            findTargetId()
                .then((pregnancyId) => {
                    if (!cancelled && pregnancyId !== null) router.replace(`/pregnancies/${pregnancyId}`);
                })
                .catch(() => {
                    // 조회에 실패하면 이동하지 않고 현재 화면을 그대로 보여줍니다.
                });
        };

        redirectIfRegistered();

        // 뒤로가기로 브라우저 캐시(bfcache)에서 화면이 복원되면 effect가 다시 실행되지 않으므로 따로 확인합니다.
        const onPageShow = (e: PageTransitionEvent) => {
            if (e.persisted) redirectIfRegistered();
        };
        window.addEventListener("pageshow", onPageShow);

        return () => {
            cancelled = true;
            window.removeEventListener("pageshow", onPageShow);
        };
    }, [router, toLinkedMother]);

    return null;
}
