import Link from "next/link";
import type { SupportPolicyItem } from "@/types/support/support.type";
import { CATEGORY_LABELS, deadlineBadge, formatDate, isNewPolicy, isUpcoming, periodText } from "./support-format";

// 목록의 정책 1건
export default function SupportPolicyCard({ policy }: { policy: SupportPolicyItem }) {
    const badge = deadlineBadge(policy.applyEndDate);

    return (
        <li className="border-b border-[#EEF2F0]">
            <Link href={`/pregnancy-guide/support/${policy.id}`} className="block px-2 py-6 hover:bg-[#F4F7F6] focus-visible:outline-2 focus-visible:outline-[#00CBA8] sm:px-6">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    <span className="rounded-full bg-[#00CBA8]/10 px-3 py-1 text-[#0E9F7E]">{CATEGORY_LABELS[policy.category]}</span>
                    {isNewPolicy(policy.sourceCreatedAt) && <span className="rounded-full bg-[#FFF084] px-3 py-1 text-[#4A4300]">신규</span>}
                    {isUpcoming(policy.applyStartDate) && <span className="rounded-full bg-[#E6F3FF] px-3 py-1 text-[#2F80D8]">시작 예정</span>}
                    {badge && <span className="rounded-full bg-[#7359D9] px-3 py-1 text-white">마감 임박 {badge}</span>}
                    {policy.agency && <span className="font-normal text-[#6B7684]">{policy.agency}</span>}
                </div>
                <h2 className="mt-3 text-lg leading-8 font-semibold break-keep sm:text-xl">{policy.title}</h2>
                {policy.summary && <p className="mt-2 line-clamp-2 text-base leading-7 text-[#6B7684]">{policy.summary}</p>}
                <p className="mt-3 line-clamp-1 text-sm text-[#6B7684]">
                    신청 기간: {periodText(policy)}
                    {policy.sourceCreatedAt && ` · 등록일 ${formatDate(policy.sourceCreatedAt)}`}
                    {policy.sourceUpdatedAt && ` · 정보 수정일 ${formatDate(policy.sourceUpdatedAt)}`}
                </p>
            </Link>
        </li>
    );
}
