"use client";

import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { SupportApiError } from "@/api/support/support.api";
import { useSupportPolicy } from "@/hooks/support/useSupportPolicies";
import { CATEGORY_LABELS, deadlineBadge, formatDate, isNewPolicy, isUpcoming, periodText } from "./support-format";
import SupportNotice from "./SupportNotice";

const linkClass = "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00CBA8]";

// 상세 화면. 외부에서 받은 글은 일반 글자로만 표시합니다. (HTML 로 해석하지 않음)
export default function SupportDetail({ policyId }: { policyId: number }) {
    const router = useRouter();
    const { data: policy, isPending, error, refetch } = useSupportPolicy(policyId);

    // 목록에서 들어왔으면 조건이 유지되도록 뒤로 가고, 바로 접속했으면 목록으로 이동합니다.
    function goBack() {
        if (window.history.length > 1) router.back();
        else router.push("/pregnancy-guide/support");
    }

    const backButton = <button type="button" onClick={goBack} className="inline-flex items-center gap-2 text-[#4E5968] hover:text-[#0E9F7E]"><ArrowLeft aria-hidden="true" className="size-4" />목록으로</button>;

    if (isPending) return <p role="status" className="py-20 text-center text-[#6B7684]">지원 정책을 불러오는 중...</p>;
    if (!policy) {
        const notFound = error instanceof SupportApiError && error.status === 404;
        return (
            <div role="alert" className="py-20 text-center">
                <p className="mb-5 text-lg font-semibold">{notFound ? "종료되었거나 없는 지원 정책이에요." : "지원 정책을 불러오지 못했어요."}</p>
                {!notFound && <button type="button" onClick={() => void refetch()} className={`${linkClass} mr-4 bg-[#00CBA8] text-white`}>다시 시도</button>}
                {backButton}
            </div>
        );
    }

    const badge = deadlineBadge(policy.applyEndDate);
    const sections = [
        ["지원 내용", policy.content ?? policy.summary],
        ["지원 대상", policy.target],
        ["선정 기준", policy.eligibility],
        ["신청 기간", periodText(policy)],
        ["신청 방법", policy.applyMethod],
        ["담당 기관", policy.agency],
        ["문의처", policy.contact],
    ].filter((section): section is [string, string] => Boolean(section[1]));

    return (
        <article>
            {backButton}
            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span className="rounded-full bg-[#00CBA8]/10 px-3 py-1 text-[#0E9F7E]">{CATEGORY_LABELS[policy.category]}</span>
                {isNewPolicy(policy.sourceCreatedAt) && <span className="rounded-full bg-[#FFF084] px-3 py-1 text-[#4A4300]">신규</span>}
                {isUpcoming(policy.applyStartDate) && <span className="rounded-full bg-[#E6F3FF] px-3 py-1 text-[#2F80D8]">시작 예정</span>}
                {badge && <span className="rounded-full bg-[#7359D9] px-3 py-1 text-white">마감 임박 {badge}</span>}
            </div>
            <h1 className="mt-4 font-nanum-square-round text-2xl leading-snug font-extrabold break-keep sm:text-4xl">{policy.title}</h1>
            <dl className="mt-8 border-t border-[#CFCFCF]">
                {sections.map(([label, value]) => (
                    <div key={label} className="grid gap-2 border-b border-[#EEF2F0] py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
                        <dt className="font-semibold">{label}</dt>
                        <dd className="leading-7 break-words whitespace-pre-line text-[#4E5968]">{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {policy.applyUrl && <a href={policy.applyUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} bg-[#00CBA8] text-white`}>공식 신청 사이트<ArrowUpRight aria-hidden="true" className="size-4" /><span className="sr-only"> (새 창)</span></a>}
                {policy.sourceUrl && <a href={policy.sourceUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} border border-[#7359D9] text-[#7359D9]`}>원문 보기<ArrowUpRight aria-hidden="true" className="size-4" /><span className="sr-only"> (새 창)</span></a>}
            </div>
            <p className="mt-6 text-sm leading-6 text-[#6B7684]">
                출처 정부24
                {policy.sourceUpdatedAt && ` · 정보 수정일 ${formatDate(policy.sourceUpdatedAt)}`}
                {` · 마지막 업데이트 ${formatDate(policy.lastSyncedAt)}`}
            </p>
            <SupportNotice />
        </article>
    );
}
