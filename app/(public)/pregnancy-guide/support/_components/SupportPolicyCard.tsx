import Link from "next/link";
import type { SupportPolicyItem } from "@/types/support/support.type";
import { CATEGORY_LABELS, deadlineBadge, formatDate, isNewPolicy, periodText } from "./support-format";

// 목록의 정책 1건
export default function SupportPolicyCard({ policy }: { policy: SupportPolicyItem }) {
    const badge = deadlineBadge(policy.applyEndDate);

    return (
        <li className="border-b border-[#E4ECE7]">
            <Link href={`/pregnancy-guide/support/${policy.id}`} className="block px-2 py-6 hover:bg-[#FAFCFA] focus-visible:outline-2 focus-visible:outline-[#00BFA5] sm:px-6">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    <span className="rounded-full bg-[#00BFA5]/10 px-3 py-1 text-[#00806E]">{CATEGORY_LABELS[policy.category]}</span>
                    {isNewPolicy(policy.sourceCreatedAt) && <span className="rounded-full bg-[#FFF084] px-3 py-1 text-[#4A4300]">신규</span>}
                    {badge && <span className="rounded-full bg-[#7359D9] px-3 py-1 text-white">마감 임박 {badge}</span>}
                    {policy.agency && <span className="font-normal text-[#85938A]">{policy.agency}</span>}
                </div>
                <h2 className="mt-3 text-lg leading-8 font-semibold break-keep sm:text-xl">{policy.title}</h2>
                {policy.summary && <p className="mt-2 line-clamp-2 text-base leading-7 text-[#76877D]">{policy.summary}</p>}
                <p className="mt-3 line-clamp-1 text-sm text-[#85938A]">
                    신청 기간: {periodText(policy)}
                    {policy.sourceUpdatedAt && ` · 정보 수정일 ${formatDate(policy.sourceUpdatedAt)}`}
                </p>
            </Link>
        </li>
    );
}
