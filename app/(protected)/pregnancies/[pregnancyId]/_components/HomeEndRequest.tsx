"use client";

import { useState } from "react";
import { cancelEndRequestApi, getCurrentPregnancyApi, updatePregnancyApi } from "@/api/pregnancies/pregnancy.api";
import type { FetusVO, PregnancyEndRequestVO } from "@/types/pregnancy/pregnancy.type";
import EndPregnancy from "./EndPregnancy";

// 산모 홈의 임신 종료 신청. 수정 API(PUT)에 태아별 end_requested를 담아 보내며, 서버에서 신청 상태는 검토중(CONSIDERING)으로 생성됩니다.
// 홈 응답에는 임신 상세 값이 없으므로, 요청 직전에 현재 임신 정보를 불러와 원래 값 그대로 보냅니다(다른 값은 바뀌지 않습니다).
export default function HomeEndRequest({
    pregnancyId,
    fetuses,
    initialRequests,
}: {
    pregnancyId: number;
    fetuses: FetusVO[];
    initialRequests: PregnancyEndRequestVO[];
}) {
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    // 검토중인 신청 목록. 홈 API가 내려준 값으로 시작하고, 신청·삭제할 때마다 갱신합니다.
    const [requests, setRequests] = useState<PregnancyEndRequestVO[]>(initialRequests);

    const handleRequestEnd = async (fetusIds: number[]) => {
        if (submitting || fetusIds.length === 0) return;
        setSubmitting(true);
        setError("");
        setMessage("");
        try {
            const current = await getCurrentPregnancyApi();
            const pregnancy = current.data;
            if (!pregnancy || pregnancy.id !== pregnancyId) {
                throw new Error("임신 정보를 찾을 수 없어요.");
            }
            const result = await updatePregnancyApi(pregnancy.id, {
                pregnancy_gestational_weeks: pregnancy.pregnancy_gestational_weeks,
                pregnancy_gestational_days: pregnancy.pregnancy_gestational_days,
                pregnancy_gestational_reference: pregnancy.pregnancy_gestational_reference,
                pregnancy_due_date: pregnancy.pregnancy_due_date,
                pregnancy_miscarriage: pregnancy.pregnancy_miscarriage,
                pregnancy_previous_birth: pregnancy.pregnancy_previous_birth,
                pregnancy_premature_birth: pregnancy.pregnancy_premature_birth,
                fetuses: fetuses.map((f) => ({
                    id: f.id,
                    fetus_name: f.fetus_name,
                    fetus_gender: f.fetus_gender,
                    end_requested: fetusIds.includes(f.id),
                })),
            });
            const created = result.data?.end_requests ?? [];
            setRequests((prev) => [...prev, ...created]);
            setMessage("임신 종료 신청이 접수되었어요. 의료진이 확인하면 결과를 알려드려요.");
        } catch (e) {
            setError(e instanceof Error ? e.message : "임신 종료 신청에 실패했습니다.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancelEnd = async (fetusIds: number[]) => {
        if (submitting || fetusIds.length === 0) return;
        setSubmitting(true);
        setError("");
        setMessage("");
        const cancelled: number[] = [];
        try {
            for (const fetusId of fetusIds) {
                const target = requests.find((r) => r.fetus_id === fetusId);
                if (!target) continue;
                await cancelEndRequestApi(pregnancyId, target.id);
                cancelled.push(fetusId);
            }
            setMessage("임신 종료 신청을 삭제했어요.");
        } catch (e) {
            setError(e instanceof Error ? e.message : "임신 종료 신청 취소에 실패했습니다.");
        } finally {
            // 일부만 성공해도 성공한 신청은 목록에서 뺍니다.
            setRequests((prev) => prev.filter((r) => !cancelled.includes(r.fetus_id)));
            setSubmitting(false);
        }
    };

    return (
        <section className="mt-10 border-t border-[#E9ECF1] pt-7.5" aria-label="임신 종료 신청">
            <EndPregnancy
                fetuses={fetuses}
                requestedIds={requests.map((r) => r.fetus_id)}
                submitting={submitting}
                message={message}
                error={error}
                onRequestEnd={handleRequestEnd}
                onCancelEnd={handleCancelEnd}
            />
        </section>
    );
}
