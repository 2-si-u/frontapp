"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentPregnancyApi } from "@/api/pregnancies/pregnancy.api";

// 이미 등록된 임신 정보가 있으면 /pregnancies/[pregnancyId]로 이동시킵니다. 화면에는 아무것도 그리지 않습니다.
// replace로 이동하므로 뒤로가기로 이 화면에 다시 돌아오지 않습니다.
export default function ExistingPregnancyRedirect() {
    const router = useRouter();

    useEffect(() => {
        let cancelled = false;

        const redirectIfRegistered = () => {
            getCurrentPregnancyApi()
                .then((result) => {
                    if (!cancelled && result.data) router.replace(`/pregnancies/${result.data.id}`);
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
    }, [router]);

    return null;
}
