import type { UseQueryResult } from "@tanstack/react-query";
import { useState } from "react";
import type { SupportPolicyPage } from "@/types/support/support.type";
import { focusRing } from "./guide-meta";
import GuidePagination from "./GuidePagination";
import PolicyListCard from "./PolicyListCard";

const boxClass = "mt-5 rounded-[28px] border border-[#CFCFCF] bg-white py-12 text-center text-[15px] text-[#6B7684]";

interface PolicySectionProps {
    result: UseQueryResult<SupportPolicyPage>;
    unavailable: boolean; // 선택한 생애주기에 해당하는 분류가 없음
    page: number;
    hideEmpty?: boolean; // 위에 다른 정보가 있어 "없어요" 안내가 필요 없음
    onPage: (page: number) => void;
}

// 끝나지 않은(진행 중·예정) 정부 지원 사업 목록
export default function PolicySection({ result, unavailable, page, hideEmpty, onPage }: PolicySectionProps) {
    const { data, isPending, isError, refetch } = result;
    const [openId, setOpenId] = useState<number | null>(null);
    const policies = unavailable ? [] : (data?.items ?? []);

    return (
        <section aria-labelledby="policy-title">
            <h3 id="policy-title" className="sr-only">지원 사업</h3>

            {!unavailable && isPending && <p role="status" className={boxClass}>지원 사업을 불러오는 중...</p>}
            {!unavailable && isError && (
                <div role="alert" className={boxClass}>
                    <p>지원 사업을 불러오지 못했어요.</p>
                    <button type="button" onClick={() => void refetch()} className={`mt-4 h-11 rounded-full bg-[#F4F7F6] px-6 font-bold text-[#0E9F7E] ${focusRing}`}>다시 시도</button>
                </div>
            )}
            {!hideEmpty && (unavailable || (data && !isError && policies.length === 0)) && <p className={boxClass}>조건에 맞는 지원 사업이 없어요.</p>}
            {!isError && (
                <ul className="space-y-3.75">
                    {policies.map((policy) => <PolicyListCard key={policy.id} policy={policy} open={openId === policy.id} onToggle={() => setOpenId(openId === policy.id ? null : policy.id)} />)}
                </ul>
            )}
            {!unavailable && data && <GuidePagination label="지원 사업 페이지" page={page} totalPages={data.total_pages} onChange={onPage} />}
        </section>
    );
}
