"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    SymptomApiError, deleteSymptomRecordApi, getSymptomListApi, getSymptomSummaryApi,
} from "@/api/symptoms/symptom.api";
import { getTodayKey, parseDateKey } from "@/lib/calender";
import {
    DEFAULT_PERIOD_VALUE, LIST_PAGE_SIZE, PERIOD_OPTIONS, formatShortDate,
} from "@/lib/symptom-view";
import useGuardianView from "@/hooks/pregnancy/useGuardianView";
import usePregnancyHome from "@/hooks/pregnancy/usePregnancyHome";
import useAuthStore from "@/stores/useAuthStore";
import type { SymptomListItemDTO, SymptomType } from "@/types/symptom/symptom.type";
import SymptomListPanel from "./SymptomListPanel";
import SymptomMonthSummary from "./SymptomMonthSummary";

// 증상 목록 페이지(증상일지 메뉴): 나의 증상 기록(필터·기간·번호 페이지네이션·삭제) + 월 증상 요약
export default function SymptomListContainer({ pregnancyId }: { pregnancyId: string }) {
    const queryClient = useQueryClient();
    const { canWrite } = useGuardianView();
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    const validId = /^\d+$/.test(pregnancyId) && Number(pregnancyId) > 0;
    const home = usePregnancyHome(pregnancyId);
    // 종료된 임신인지 알기 전에는 목록을 불러오지 않아, 기본 기간이 바뀌며 두 번 조회되는 일을 막는다.
    const enabled = validId && (userId !== undefined || sessionVersion === 0) && !home.isPending;

    const [todayKey] = useState(getTodayKey);
    const [chosenPeriod, setChosenPeriod] = useState<string | null>(null);
    // 사용자가 고르기 전까지 기본 기간: 진행 중인 임신은 최근 30일, 종료된 임신은 전체
    const periodValue = chosenPeriod ?? (home.ended ? "all" : DEFAULT_PERIOD_VALUE);
    const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomType[]>([]);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const periodDays = PERIOD_OPTIONS.find((option) => option.value === periodValue)?.days ?? null;
    const baseKey = ["symptom", sessionVersion, userId, pregnancyId] as const;

    // 기간·증상 필터가 적용된 목록 (현재 페이지의 기록만 불러온다)
    const listQuery = useQuery({
        queryKey: [...baseKey, "list", periodDays, selectedSymptoms, page],
        queryFn: ({ signal }) =>
            getSymptomListApi(
                pregnancyId,
                { periodDays, symptoms: selectedSymptoms, offset: (page - 1) * LIST_PAGE_SIZE, limit: LIST_PAGE_SIZE },
                signal,
            ),
        placeholderData: keepPreviousData,
        enabled,
        retry: false,
    });

    // 필터와 상관없이 기록이 하나라도 있는지 (없을 때만 "아직 기록된 증상이 없어요" 빈 화면)
    const anyQuery = useQuery({
        queryKey: [...baseKey, "any"],
        queryFn: ({ signal }) =>
            getSymptomListApi(pregnancyId, { periodDays: null, symptoms: [], offset: 0, limit: 1 }, signal),
        enabled,
        retry: false,
    });

    const summaryQuery = useQuery({
        queryKey: [...baseKey, "summary"],
        queryFn: ({ signal }) => getSymptomSummaryApi(pregnancyId, signal),
        enabled,
        retry: false,
    });

    const deleteMutation = useMutation({
        mutationFn: (item: SymptomListItemDTO) => deleteSymptomRecordApi(pregnancyId, item.id),
        onSuccess: () => {
            setDeleteError(null);
            queryClient.invalidateQueries({ queryKey: ["symptom"] });
            queryClient.invalidateQueries({ queryKey: ["calender"] });
        },
        onError: (error) => setDeleteError(error.message),
    });

    const handleDelete = (item: SymptomListItemDTO) => {
        if (!window.confirm(`${formatShortDate(item.record_date)} 증상 기록을 삭제할까요? 삭제한 기록은 되돌릴 수 없어요.`)) return;
        // 마지막 페이지의 마지막 기록을 지우면 이전 페이지로 이동한다.
        const wasLastOnPage = (listQuery.data?.items.length ?? 0) <= 1 && page > 1;
        deleteMutation.mutate(item, { onSuccess: () => { if (wasLastOnPage) setPage(page - 1); } });
    };

    const toggleSymptom = (symptom: SymptomType) => {
        setPage(1);
        setSelectedSymptoms((current) =>
            current.includes(symptom) ? current.filter((item) => item !== symptom) : [...current, symptom],
        );
    };

    const changePeriod = (value: string) => {
        setPage(1);
        setChosenPeriod(value);
    };

    const firstError = listQuery.error ?? anyQuery.error ?? summaryQuery.error;
    const unauthorized = firstError instanceof SymptomApiError && firstError.status === 401;
    // 404 중에서도 "임신 정보" 오류만 안내 화면으로 보여주고, 그 밖의 오류(서버 라우트 없음 등)는 실제 메시지를 목록 영역에 표시한다.
    const pregnancyMissing =
        firstError instanceof SymptomApiError && firstError.status === 404 && firstError.message.includes("임신 정보");
    if (!validId || unauthorized || pregnancyMissing) {
        return (
            <section role="alert" className="rounded-feed-lg border border-line p-12 text-center font-pretendard text-ink">
                <h1 className="text-xl font-bold">{unauthorized ? "로그인이 필요해요" : "임신 정보를 찾을 수 없어요"}</h1>
                <Link
                    href={unauthorized ? `/login?redirect=${encodeURIComponent(`/pregnancies/${pregnancyId}/symptoms`)}` : "/my"}
                    className="mt-6 inline-flex h-12 items-center rounded-pill bg-brand px-6 text-[20px] font-bold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text">
                    {unauthorized ? "로그인" : "마이페이지"}
                </Link>
            </section>
        );
    }

    const items = listQuery.data?.items ?? [];
    const totalPages = Math.max(1, Math.ceil((listQuery.data?.total_count ?? 0) / LIST_PAGE_SIZE));
    const loading = listQuery.isPending || anyQuery.isPending;
    const errorMessage = listQuery.error?.message ?? anyQuery.error?.message ?? deleteError;
    const hasAnyRecord = (anyQuery.data?.total_count ?? 0) > 0;
    const month = summaryQuery.data?.month ?? parseDateKey(todayKey).month;

    return (
        <div className="grid grid-cols-[minmax(0,1fr)_422px] items-stretch gap-6 font-pretendard text-[20px]">
            <SymptomListPanel
                pregnancyId={pregnancyId}
                canWrite={canWrite}
                todayKey={todayKey}
                items={items}
                loading={loading}
                errorMessage={errorMessage}
                hasAnyRecord={hasAnyRecord}
                selectedSymptoms={selectedSymptoms}
                periodValue={periodValue}
                page={page}
                totalPages={totalPages}
                deletingId={deleteMutation.isPending ? deleteMutation.variables?.id ?? null : null}
                onToggleSymptom={toggleSymptom}
                onChangePeriod={changePeriod}
                onChangePage={setPage}
                onDelete={handleDelete}
            />
            <SymptomMonthSummary pregnancyId={pregnancyId} canWrite={canWrite} month={month} summary={summaryQuery.data} />
        </div>
    );
}
