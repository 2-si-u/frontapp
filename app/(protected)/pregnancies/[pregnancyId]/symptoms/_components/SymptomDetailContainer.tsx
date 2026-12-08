"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SymptomApiError, deleteSymptomRecordApi, getSymptomDetailApi } from "@/api/symptoms/symptom.api";
import { getPregnancyHomeApi } from "@/api/pregnancies/pregnancy-home.api";
import { formatGestation, getTodayKey } from "@/lib/calender";
import { formatShortDate } from "@/lib/symptom-view";
import useGuardianView from "@/hooks/pregnancy/useGuardianView";
import useAuthStore from "@/stores/useAuthStore";
import SafetyNotice from "./SafetyNotice";
import SymptomDetailMain from "./SymptomDetailMain";
import SymptomDetailSide from "./SymptomDetailSide";

// 증상 상세 페이지: 한 날짜의 증상 기록을 보여주고, 삭제하면 목록으로 돌아간다.
export default function SymptomDetailContainer({ pregnancyId, recordId }: { pregnancyId: string; recordId: string }) {
    const router = useRouter();
    const { canWrite } = useGuardianView();
    const queryClient = useQueryClient();
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    const validId = /^\d+$/.test(pregnancyId) && Number(pregnancyId) > 0 && /^\d+$/.test(recordId) && Number(recordId) > 0;
    const enabled = validId && (userId !== undefined || sessionVersion === 0);

    const [todayKey] = useState(getTodayKey);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const listHref = `/pregnancies/${pregnancyId}/symptoms`;

    const detailQuery = useQuery({
        queryKey: ["symptom", sessionVersion, userId, pregnancyId, "detail", recordId],
        queryFn: ({ signal }) => getSymptomDetailApi(pregnancyId, recordId, signal),
        enabled,
        retry: false,
    });
    // 임신 주수 계산용(기록 날짜 기준의 주·일). 실패해도 상세는 그대로 보여줍니다.
    const homeQuery = useQuery({
        queryKey: ["pregnancy-home", sessionVersion, userId, pregnancyId],
        queryFn: ({ signal }) => getPregnancyHomeApi(pregnancyId, signal),
        enabled,
        retry: false,
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteSymptomRecordApi(pregnancyId, Number(recordId)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["symptom"] });
            queryClient.invalidateQueries({ queryKey: ["calender"] });
            router.push(listHref);
        },
        onError: (error) => setDeleteError(error.message),
    });

    const detail = detailQuery.data;
    const error = detailQuery.error;

    const unauthorized = error instanceof SymptomApiError && error.status === 401;
    const missingRecord = error instanceof SymptomApiError && error.status === 404 && error.message.includes("증상 기록");
    const pregnancyMissing = error instanceof SymptomApiError && error.status === 404 && error.message.includes("임신 정보");
    // 404는 "증상 기록 없음"/"임신 정보 없음"만 안내 화면으로, 그 밖의 오류는 아래 오류 화면에서 실제 메시지를 보여준다.
    if (!validId || unauthorized || missingRecord || pregnancyMissing) {
        return (
            <section role="alert" className="rounded-feed-lg border border-line p-12 text-center font-pretendard text-ink">
                <h1 className="text-xl font-bold">
                    {unauthorized ? "로그인이 필요해요" : missingRecord ? "증상 기록을 찾을 수 없어요" : "임신 정보를 찾을 수 없어요"}
                </h1>
                <Link
                    href={unauthorized ? `/login?redirect=${encodeURIComponent(`${listHref}/${recordId}`)}` : missingRecord ? listHref : "/my"}
                    className="mt-6 inline-flex h-12 items-center rounded-pill bg-brand px-6 text-[20px] font-bold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text">
                    {unauthorized ? "로그인" : missingRecord ? "증상 기록 목록" : "마이페이지"}
                </Link>
            </section>
        );
    }

    if (detailQuery.isError) {
        return (
            <section role="alert" className="rounded-feed-lg border border-line p-12 text-center font-pretendard text-ink">
                <h1 className="text-xl font-bold">증상 기록을 불러오지 못했어요</h1>
                <p className="mt-2 text-[20px] text-mute">{detailQuery.error.message}</p>
                <button
                    type="button"
                    onClick={() => detailQuery.refetch()}
                    className="mt-6 inline-flex h-12 items-center rounded-pill bg-brand px-6 text-[20px] font-bold text-white hover:bg-brand-hover">
                    다시 시도
                </button>
            </section>
        );
    }

    if (!detail) return <p className="py-12 font-pretendard text-mute">증상 기록을 불러오고 있어요.</p>;

    const home = homeQuery.data;
    const gestation = home ? formatGestation(home.gestational_weeks, home.gestational_days, home.as_of_date, detail.record_date) : null;
    const isToday = detail.record_date === todayKey;
    // 보호자는 수정·삭제 버튼을 볼 수 없습니다.
    const viewDetail = { ...detail, writable: detail.writable && canWrite };

    const handleDelete = () => {
        if (!window.confirm(`${formatShortDate(detail.record_date)} 증상 기록을 삭제할까요? 삭제한 기록은 되돌릴 수 없어요.`)) return;
        setDeleteError(null);
        deleteMutation.mutate();
    };

    return (
        <div className="font-pretendard text-[20px]">
            <div className="grid grid-cols-[minmax(0,1fr)_422px] items-start gap-6">
                <SymptomDetailMain
                    pregnancyId={pregnancyId}
                    detail={viewDetail}
                    gestation={gestation}
                    isToday={isToday}
                    deleting={deleteMutation.isPending}
                    deleteError={deleteError}
                    onDelete={handleDelete}
                />
                <SymptomDetailSide pregnancyId={pregnancyId} detail={viewDetail} isToday={isToday} />
            </div>
            <SafetyNotice />
        </div>
    );
}
