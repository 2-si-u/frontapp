"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { updatePregnancyApi } from "@/api/pregnancies/pregnancy.api";
import type { FetusVO, PregnancyVO } from "@/types/pregnancy/pregnancy.type";
import NewInput, { changeHistoryValue, GENDER_VALUES, getLmpWeeks, MAX_BABIES, MAX_GESTATIONAL_WEEKS, type BabyForm, type GenderIndex } from "../../../new/_components/NewInput";
import NewSummary from "../../../new/_components/NewSummary";

// 서버의 태아 정보를 입력 폼 형태로 바꿉니다. 새로 추가하는 태아 id와 겹치지 않도록 id는 서버 값을 그대로 씁니다.
const toBabyForm = (fetus: FetusVO): BabyForm => ({
    id: fetus.id,
    name: fetus.fetus_name,
    gender: GENDER_VALUES.indexOf(fetus.fetus_gender) as GenderIndex,
});

// 임신 정보 수정 화면의 상태와 수정 요청을 맡습니다. 입력란(NewInput)과 요약(NewSummary)은 등록 화면과 같은 컴포넌트를 씁니다.
export default function UpdateContainer({ pregnancy, fetuses }: { pregnancy: PregnancyVO; fetuses: FetusVO[] }) {
    // 주·일 입력란은 서버에 저장된 값으로 채웁니다. 마지막 생리 시작일로 계산한 값을 미리 채우지 않습니다.
    const initialLmp = new Date(pregnancy.pregnancy_gestational_reference);
    const hasLmp = !Number.isNaN(initialLmp.getTime());

    const [weeks, setWeeks] = useState(String(pregnancy.pregnancy_gestational_weeks ?? ""));
    const [days, setDays] = useState(String(pregnancy.pregnancy_gestational_days ?? ""));
    const [lmp, setLmp] = useState<Date | null>(hasLmp ? initialLmp : null);
    // 기존 태아 id는 서버 값이므로, 새 태아는 그보다 큰 번호부터 부여합니다.
    const existingIds = new Set(fetuses.map((f) => f.id));
    const [babies, setBabies] = useState<BabyForm[]>(() => fetuses.map(toBabyForm));
    const [nextId, setNextId] = useState(() => Math.max(0, ...fetuses.map((f) => f.id)) + 1);
    const [history, setHistory] = useState<number[]>([
        pregnancy.pregnancy_miscarriage,
        pregnancy.pregnancy_previous_birth,
        pregnancy.pregnancy_premature_birth,
    ]);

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
        const weekCount = weeks ? Number(weeks) : null;
        const dayCount = days ? Number(days) : 0;
        if (weekCount !== null && (weekCount < 0 || weekCount > MAX_GESTATIONAL_WEEKS)) {
            setSubmitError("임신 주수가 43주 이상이면 수정할 수 없어요. 0~42주 사이로 입력해 주세요.");
            return;
        }
        if (getLmpWeeks(lmp) > MAX_GESTATIONAL_WEEKS) {
            setSubmitError("마지막 생리 시작일 기준 임신 주수가 43주 이상이라 수정할 수 없어요. 날짜를 다시 확인해 주세요.");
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
        if (babies.length === 0 || babies.some((b) => !b.name.trim())) {
            setSubmitError("모든 태아의 태명을 입력해 주세요.");
            return;
        }

        setSubmitting(true);
        setSubmitError("");
        try {
            await updatePregnancyApi(pregnancy.id, {
                // 주·일 입력란의 값이 있으면 그대로 저장(우선)되고, 비워 두면 서버가 마지막 생리 시작일로 자동 계산합니다.
                pregnancy_gestational_weeks: weekCount,
                pregnancy_gestational_days: weekCount === null ? null : dayCount,
                pregnancy_gestational_reference: lmp.toISOString(),
                pregnancy_due_date: pregnancy.pregnancy_due_date,
                pregnancy_miscarriage: history[0],
                pregnancy_previous_birth: history[1],
                pregnancy_premature_birth: history[2],
                fetuses: babies.map((b) => ({
                    // 이미 등록된 태아만 id를 보내 서버가 수정 대상으로 인식하게 합니다.
                    ...(existingIds.has(b.id) ? { id: b.id } : {}),
                    fetus_name: b.name.trim(),
                    fetus_gender: b.gender === -1 ? "UNKNOWN" : GENDER_VALUES[b.gender],
                })),
            });
            // 산모 홈이 이전 주수를 잠깐이라도 보여주지 않도록 캐시를 비운 뒤 이동합니다.
            queryClient.removeQueries({ queryKey: ["pregnancy-home"] });
            router.replace(`/pregnancies/${pregnancy.id}`);
            router.refresh();
        } catch (e) {
            setSubmitError(e instanceof Error ? e.message : "임신 정보 수정에 실패했습니다.");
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
            <div className="flex gap-1.5 whitespace-nowrap text-[13px] text-mute-light">
                <span>마이페이지</span>
                <span>›</span>
                <span>태아 정보 수정</span>
            </div>
            <h1 className="mt-2.5 text-[32px] font-bold tracking-[-0.6px]">임신 정보를 수정해 주세요</h1>
            <p className="mt-3.5 text-[15px] text-mute">등록된 임신 정보를 최신 상태로 바꿀 수 있어요.</p>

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
                    title="수정 요약"
                    description="저장 전 수정한 내용을 확인해 주세요."
                    submitLabel="저장하기"
                    submittingLabel="저장 중..."
                    cancelHref={`/pregnancies/${pregnancy.id}`}
                    footnote="저장한 내용은 마이페이지에 바로 반영돼요."
                />
            </div>
        </main>
    );
}
