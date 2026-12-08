import { ReactNode } from "react";

interface SectionTitleProps {
    eyebrow: string;
    title: string;
    desc: string;
    action?: ReactNode;
}

// 상세 페이지의 큰 섹션(리뷰 · 문의 · 배송 · 교환/반품)이 함께 쓰는 제목
export default function SectionTitle({ eyebrow, title, desc, action }: SectionTitleProps) {
    return (
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
                <p className="text-[20px] font-bold tracking-[0.18em] text-bs-mint">{eyebrow}</p>
                <h2 className="mt-3 text-[28px] font-bold leading-snug tracking-tight text-[#2A4B43]">{title}</h2>
                <p className="mt-3 text-[20px] leading-7 text-bs-sub">{desc}</p>
            </div>
            {action}
        </div>
    );
}
