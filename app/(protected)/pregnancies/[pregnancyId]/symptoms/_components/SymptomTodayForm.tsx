"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveSymptomTodayApi } from "@/api/symptoms/symptom.api";
import { DEFAULT_INTENSITY } from "@/lib/symptom";
import type { SymptomCondition, SymptomTodayResponseDTO, SymptomType } from "@/types/symptom/symptom.type";
import ConditionStep from "./ConditionStep";
import IntensityStep from "./IntensityStep";
import MemoStep from "./MemoStep";
import SymptomStep from "./SymptomStep";
import SymptomSummaryCard from "./SymptomSummaryCard";

// 조회한 오늘의 기록을 초기값으로 폼을 채우고, 저장하면 오늘 기록을 등록/수정한다.
export default function SymptomTodayForm({ pregnancyId, data }: { pregnancyId: string; data: SymptomTodayResponseDTO }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const record = data.record;

    const [condition, setCondition] = useState<SymptomCondition | null>(record?.condition ?? null);
    const [symptoms, setSymptoms] = useState<SymptomType[]>(record?.symptoms.map((item) => item.type) ?? []);
    const [intensities, setIntensities] = useState<Partial<Record<SymptomType, number>>>(() =>
        Object.fromEntries((record?.symptoms ?? []).map((item) => [item.type, item.intensity ?? DEFAULT_INTENSITY])),
    );
    const [memo, setMemo] = useState(record?.memo ?? "");
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const saveMutation = useMutation({
        mutationFn: () =>
            saveSymptomTodayApi(pregnancyId, {
                condition: condition as SymptomCondition,
                symptoms,
                intensities,
                memo: memo.trim() || null,
            }),
        onSuccess: () => {
            setMessage({ type: "success", text: "오늘의 증상 기록을 저장했어요." });
            queryClient.invalidateQueries({ queryKey: ["symptom"] });
            queryClient.invalidateQueries({ queryKey: ["calender"] });
            // 저장하면 "나의 증상 기록" 목록 화면으로 이동해 방금 기록을 확인한다.
            router.push(`/pregnancies/${pregnancyId}/symptoms`);
        },
        onError: (error) => setMessage({ type: "error", text: error.message }),
    });

    // 증상을 켜면 기본 강도(3)를 넣고, 끄면 강도도 함께 지운다.
    const toggleSymptom = (symptom: SymptomType) => {
        setMessage(null);
        if (symptoms.includes(symptom)) {
            setSymptoms((current) => current.filter((item) => item !== symptom));
            setIntensities((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== symptom)));
        } else {
            setSymptoms((current) => [...current, symptom]);
            setIntensities((current) => ({ ...current, [symptom]: DEFAULT_INTENSITY }));
        }
    };

    const disabled = !data.writable;

    return (
        <div className="font-pretendard">
            <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-6">
                <section aria-label="증상 기록 작성" className="flex flex-col gap-10 rounded-3xl border border-[#ECEEF3] bg-white px-[43px] pb-12 pt-[42px] shadow-[0_6px_18px_rgb(0_0_0/0.06)]">
                    <ConditionStep value={condition} disabled={disabled} onChange={(value) => { setMessage(null); setCondition(value); }} />
                    <hr className="border-[#F0F2F6]" />
                    <SymptomStep selected={symptoms} disabled={disabled} onToggle={toggleSymptom} />
                    <IntensityStep
                        symptoms={symptoms}
                        intensities={intensities}
                        disabled={disabled}
                        onChange={(symptom, level) => { setMessage(null); setIntensities((current) => ({ ...current, [symptom]: level })); }}
                    />
                    <MemoStep value={memo} disabled={disabled} onChange={(value) => { setMessage(null); setMemo(value); }} />
                </section>

                <SymptomSummaryCard
                    pregnancyId={pregnancyId}
                    condition={condition}
                    symptoms={symptoms}
                    recentRecords={data.recent_records}
                    canSave={data.writable && condition !== null}
                    saving={saveMutation.isPending}
                    message={disabled ? { type: "error", text: "종료된 임신의 증상 기록은 수정할 수 없어요." } : message}
                    onSave={() => saveMutation.mutate()}
                />
            </div>

            <p className="mt-[52px] flex h-[50px] w-[727px] max-w-full items-center gap-3 rounded-xl bg-[#FFF1F4] px-[23px] text-[14px] font-bold text-[#C2415D]">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FF6F8E] text-[14px] leading-none text-white" aria-hidden="true">!</span>
                출혈, 심한 복통, 태동 감소 등 우려되는 증상이 있을 경우 기록만 하지 말고 의료진에게 바로 문의하세요.
            </p>
        </div>
    );
}
