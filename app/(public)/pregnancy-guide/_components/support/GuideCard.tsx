import { Phone } from "lucide-react";
import type { GuideArticle } from "@/types/pregnancy-guide/pregnancy-guide.type";
import ExpandableCard from "./ExpandableCard";
import { CATEGORY_STYLE, focusRing } from "./guide-meta";

// 안내 글 안에 있는 상담 전화번호를 찾습니다.
const PHONE_PATTERN = /(국민건강보험공단|고용노동부 고객상담센터) (\d{4}(?:-\d{4})?)/;

interface GuideCardProps {
    article: GuideArticle;
    open: boolean;
    onToggle: () => void;
    boxed?: boolean;
}

// 안내 글 1건
export default function GuideCard({ article, open, onToggle, boxed }: GuideCardProps) {
    const official = article.category === "지원 혜택" || article.category === "출산 준비";
    const cells = article.sections.map((section) => {
        const phone = section.content.join(" ").match(PHONE_PATTERN);
        return {
            title: section.title,
            content: (
                <>
                    {section.content.map((paragraph) => <p key={paragraph} className="break-keep">{paragraph}</p>)}
                    {phone && <a href={`tel:${phone[2]}`} className={`mt-3 inline-flex h-8 items-center gap-2 rounded-full border border-[#E3E8E6] bg-white px-3 text-[13px] font-bold text-[#00CBA8] ${focusRing}`}><Phone aria-hidden="true" className="size-3.5" />{phone[1]} {phone[2]}</a>}
                </>
            ),
        };
    });

    return (
        <ExpandableCard
            id={article.id} open={open} onToggle={onToggle} boxed={boxed}
            tag={{ label: article.category, tone: CATEGORY_STYLE[article.category].tone }}
            meta={<span>{article.source.name}</span>}
            title={article.title} summary={article.summary} cells={cells}
            info={article.source.collectedAt && `수집일 ${article.source.collectedAt}`}
            footer={<p>출처 {article.source.name}{article.source.collectedAt && ` · 수집일 ${article.source.collectedAt}`}</p>}
            link={{ href: article.source.url, label: official ? "공식 안내 확인" : "원문 확인" }}
        />
    );
}
