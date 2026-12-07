"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { SymptomApiError, getSymptomTodayApi } from "@/api/symptoms/symptom.api";
import SymptomTodayForm from "./SymptomTodayForm";
import useGuardianView from "@/hooks/pregnancy/useGuardianView";
import useAuthStore from "@/stores/useAuthStore";

// 증상 기록 페이지: 오늘의 기록 + 최근 기록을 조회하고, 로딩/오류 상태를 처리한다.
export default function SymptomTodayContainer({ pregnancyId }: { pregnancyId: string }) {
    const guardian = useGuardianView();
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    const validId = /^\d+$/.test(pregnancyId) && Number(pregnancyId) > 0;
    const enabled = validId && (userId !== undefined || sessionVersion === 0);

    const query = useQuery({
        queryKey: ["symptom", "today", sessionVersion, userId, pregnancyId],
        queryFn: ({ signal }) => getSymptomTodayApi(pregnancyId, signal),
        enabled,
        retry: false,
    });
    const data = query.data;

    if (!validId || (query.error instanceof SymptomApiError && (query.error.status === 401 || query.error.status === 404))) {
        const unauthorized = query.error instanceof SymptomApiError && query.error.status === 401;
        return (
            <section role="alert" className="rounded-feed-lg border border-line p-12 text-center font-pretendard text-ink">
                <h1 className="text-xl font-bold">{unauthorized ? "로그인이 필요해요" : "임신 정보를 찾을 수 없어요"}</h1>
                <Link
                    href={unauthorized ? `/login?redirect=${encodeURIComponent(`/pregnancies/${pregnancyId}/symptoms`)}` : "/my"}
                    className="mt-6 inline-flex h-12 items-center rounded-pill bg-brand px-6 text-small font-bold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text">
                    {unauthorized ? "로그인" : "마이페이지"}
                </Link>
            </section>
        );
    }

    if (query.isError) {
        return (
            <section role="alert" className="rounded-feed-lg border border-line p-12 text-center font-pretendard text-ink">
                <h1 className="text-xl font-bold">증상 기록을 불러오지 못했어요</h1>
                <p className="mt-2 text-small text-mute">{query.error.message}</p>
                <button
                    type="button"
                    onClick={() => query.refetch()}
                    className="mt-6 inline-flex h-12 items-center rounded-pill bg-brand px-6 text-small font-bold text-white hover:bg-brand-hover">
                    다시 시도
                </button>
            </section>
        );
    }

    // 주소를 직접 입력해 들어온 보호자에게는 작성 폼을 보여주지 않습니다.
    if (guardian.readOnly) {
        return (
            <section role="alert" className="rounded-feed-lg border border-line p-12 text-center font-pretendard text-ink">
                <h1 className="text-xl font-bold">보호자는 증상을 기록할 수 없어요</h1>
                <Link
                    href={`/pregnancies/${pregnancyId}/symptoms`}
                    className="mt-6 inline-flex h-12 items-center rounded-pill bg-brand px-6 text-small font-bold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text">
                    증상 기록 목록
                </Link>
            </section>
        );
    }

    if (!data || guardian.isPending) return <p className="py-12 font-pretendard text-mute">증상 기록을 불러오고 있어요.</p>;

    return <SymptomTodayForm pregnancyId={pregnancyId} data={data} />;
}
