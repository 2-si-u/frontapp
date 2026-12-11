import { useSupportPolicy } from "@/hooks/support/useSupportPolicies";
import type { SupportPolicyItem } from "@/types/support/support.type";
import { deadlineBadge, formatDate, isNewPolicy, isUpcoming, periodText } from "../../support/_components/support-format";
import ExpandableCard from "./ExpandableCard";

const badgeClass = "rounded-full px-3 py-1 font-bold";

interface PolicyListCardProps {
    policy: SupportPolicyItem;
    open: boolean;
    onToggle: () => void;
}

// 지원 사업 1건. 누르면 펼쳐서 내용을 보여 주고, "자세히 보기"로 상세 페이지에 이동합니다.
export default function PolicyListCard({ policy, open, onToggle }: PolicyListCardProps) {
    // 대상·신청 방법 등은 상세 응답에만 있어 펼쳤을 때 불러옵니다.
    const { data: detail, isError } = useSupportPolicy(policy.id, open);
    const badge = deadlineBadge(policy.applyEndDate);

    const rows: [string, string | null | undefined][] = detail
        ? [
            ["지원 내용", detail.content ?? detail.summary],
            ["지원 대상", detail.target],
        ]
        : [["지원 내용", isError ? "내용을 불러오지 못했어요. 자세히 보기에서 확인해 주세요." : "불러오는 중..."]];
    const cells = rows.filter((row): row is [string, string] => Boolean(row[1])).map(([title, content]) => ({ title, content }));

    const info = [
        `신청 기간: ${periodText(policy)}`,
        policy.sourceCreatedAt && `등록일 ${formatDate(policy.sourceCreatedAt)}`,
        policy.sourceUpdatedAt && `정보 수정일 ${formatDate(policy.sourceUpdatedAt)}`,
    ].filter(Boolean).join(" · ");

    return (
        <li>
            <ExpandableCard
                id={`policy-${policy.id}`} open={open} onToggle={onToggle}
                boxed
                tag={{ label: "지원 혜택", tone: "bg-[#7359D9]/10 text-[#7359D9]" }}
                meta={
                    <>
                        {isNewPolicy(policy.sourceCreatedAt) && <span className={`${badgeClass} bg-[#FFF0A6] text-[#4A4300]`}>신규</span>}
                        {isUpcoming(policy.applyStartDate) && <span className={`${badgeClass} bg-[#E6F3FF] text-[#2F80D8]`}>시작 예정</span>}
                        {badge && <span className={`${badgeClass} bg-[#8B7CF6] text-white`}>마감 임박 {badge}</span>}
                        <span className="text-sm text-[#6B7684]">{policy.agency}</span>
                    </>
                }
                title={policy.title} summary={policy.summary} info={info} cells={cells}
                footer={<p>담당 기관 {policy.agency ?? "공식 안내에서 확인"}{policy.sourceUpdatedAt && ` · 정보 수정일 ${formatDate(policy.sourceUpdatedAt)}`}</p>}
                link={{ href: `/pregnancy-guide/support/${policy.id}`, label: "자세히 보기", internal: true }}
            />
        </li>
    );
}
