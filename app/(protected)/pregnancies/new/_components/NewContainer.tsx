"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import ExistingPregnancyRedirect from "@/components/pregnancy/ExistingPregnancyRedirect";
import { createPregnancyApi } from "@/api/pregnancies/pregnancy.api";
import NewInput, { changeHistoryValue, GENDER_VALUES, getLmpWeeks, MAX_BABIES, MAX_GESTATIONAL_WEEKS, type BabyForm } from "./NewInput";
import NewSummary from "./NewSummary";

// 임신 등록 화면의 상태와 등록 요청을 맡고, 입력란(NewInput)과 등록 요약(NewSummary)을 합칩니다.
export default function NewContainer() {
    const [weeks, setWeeks] = useState("");
    const [days, setDays] = useState("");
    const [lmp, setLmp] = useState<Date | null>(null);
    const [babies, setBabies] = useState<BabyForm[]>([{ id: 1, name: "", gender: -1 }]);
    const [nextId, setNextId] = useState(2);
    const [history, setHistory] = useState<number[]>([0, 0, 0]);

    // ── 등록하기: 임신 정보와 태아 정보를 한 요청으로 서버에 저장
    const router = useRouter();
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const handleSubmit = async () => {
        if (submitting) return;

        if (!lmp) {
            setSubmitError("마지막 생리 시작일을 선택해 주세요.");
            return;
        }
        // 주수는 선택 입력입니다. 비워 두면 서버에는 null로 보내고 마지막 생리 시작일 기준으로 계산합니다.
        const weekCount = weeks ? Number(weeks) : null;
        const dayCount = days ? Number(days) : 0;
        if (weekCount !== null && (weekCount < 0 || weekCount > MAX_GESTATIONAL_WEEKS)) {
            setSubmitError("임신 주수가 43주 이상이면 등록할 수 없어요. 0~42주 사이로 입력해 주세요.");
            return;
        }
        if (getLmpWeeks(lmp) > MAX_GESTATIONAL_WEEKS) {
            setSubmitError("마지막 생리 시작일 기준 임신 주수가 43주 이상이라 등록할 수 없어요. 날짜를 다시 확인해 주세요.");
            return;
        }
        if (dayCount > 6) {
            setSubmitError("일수는 0~6일 사이로 입력해 주세요.");
            return;
        }
        if (weekCount === null && days) {
            setSubmitError("일수를 입력할 때는 주수도 입력해 주세요.");
            return;
        }
        if (babies.some((b) => !b.name.trim())) {
            setSubmitError("모든 태아의 태명을 입력해 주세요.");
            return;
        }

        setSubmitting(true);
        setSubmitError("");
        try {
            const result = await createPregnancyApi({
                // 주 입력란의 값은 pregnancy_gestational_weeks, 일 입력란의 값은 pregnancy_gestational_days에 저장됩니다.
                pregnancy_gestational_weeks: weekCount,
                pregnancy_gestational_days: weekCount === null ? null : dayCount,
                // 마지막 생리 시작일이 임신 주수 기준일(pregnancy_gestational_reference)입니다.
                pregnancy_gestational_reference: lmp.toISOString(),
                pregnancy_due_date: null,
                pregnancy_miscarriage: history[0],
                pregnancy_previous_birth: history[1],
                pregnancy_premature_birth: history[2],
                fetuses: babies.map((b) => ({
                    fetus_name: b.name.trim(),
                    fetus_gender: b.gender === -1 ? "UNKNOWN" : GENDER_VALUES[b.gender],
                })),
            });
            const pregnancyId = result.data?.pregnancy.id;
            if (pregnancyId === undefined) throw new Error("등록 결과를 확인할 수 없습니다.");
            // 등록 전에 조회한 빈 목록이 복원되지 않도록 관련 캐시를 갱신합니다.
            await Promise.all([["my-dashboard"], ["my-care-context"]].map(async (queryKey) => {
                await queryClient.cancelQueries({ queryKey });
                queryClient.removeQueries({ queryKey, type: "inactive" });
                await queryClient.invalidateQueries({ queryKey });
            }));
            // 등록 화면이 히스토리에 남지 않도록 replace로 이동합니다.
            router.replace(`/pregnancies/${pregnancyId}`);
        } catch (e) {
            setSubmitError(e instanceof Error ? e.message : "임신 정보 등록에 실패했습니다.");
        } finally {
            setSubmitting(false);
        }
    };

    // ── 마지막 생리 시작일 선택 (주·일 입력란은 채우지 않습니다. 비워 두면 서버가 이 날짜로 자동 계산합니다)
    const pickLmp = (d: Date) => {
        setLmp(d);
    };

    // ── 태아 목록
    const updateBaby = (id: number, patch: Partial<BabyForm>) => {
        setBabies((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    };

    const addBaby = () => {
        if (babies.length >= MAX_BABIES) return;
        setBabies((prev) => [...prev, { id: nextId, name: "", gender: -1 }]);
        setNextId((prev) => prev + 1);
    };

    const removeBaby = (id: number) => {
        setBabies((prev) => prev.filter((b) => b.id !== id));
    };

    const changeHistory = (index: number, delta: number) => {
        setHistory((prev) => changeHistoryValue(prev, index, delta));
    };

    return (
        <main className="mx-auto w-full max-w-desktop-n pt-13.5 pb-20 font-pretendard text-ink">
            {/* 이미 임신 정보를 등록했다면 이 화면에 머물지 못하게 합니다(뒤로가기 포함). */}
            <ExistingPregnancyRedirect />
            <div className="flex gap-1.5 whitespace-nowrap text-[13px] text-mute-light">
                <span>마이페이지</span>
                <span>›</span>
                <span>임신 등록</span>
            </div>
            <h1 className="mt-2.5 text-[32px] font-bold tracking-[-0.6px]">우리 아이를 등록해 주세요</h1>
            <p className="mt-3.5 text-[15px] text-mute">아기와 함께하는 소중한 여정을 시작해 보세요.</p>

            <div className="mt-9.5 grid grid-cols-[870px_424px] items-start gap-6.5">
                <NewInput
                    weeks={weeks}
                    days={days}
                    lmp={lmp}
                    babies={babies}
                    history={history}
                    onWeeksChange={setWeeks}
                    onDaysChange={setDays}
                    onPickLmp={pickLmp}
                    onUpdateBaby={updateBaby}
                    onAddBaby={addBaby}
                    onRemoveBaby={removeBaby}
                    onChangeHistory={changeHistory}
                />
                <NewSummary
                    weeks={weeks}
                    days={days}
                    lmp={lmp}
                    babies={babies}
                    history={history}
                    submitting={submitting}
                    submitError={submitError}
                    onSubmit={handleSubmit}
                />
            </div>
        </main>
    );
}
