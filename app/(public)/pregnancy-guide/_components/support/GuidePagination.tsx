import { ChevronLeft, ChevronRight } from "lucide-react";
import { focusRing } from "./guide-meta";

const buttonClass = `flex size-11 items-center justify-center rounded-full text-[15px] font-bold disabled:cursor-default disabled:opacity-30 ${focusRing}`;
const WINDOW = 5; // 한 번에 보여 줄 번호 수

interface GuidePaginationProps {
    label: string;
    page: number;
    totalPages: number;
    onChange: (page: number) => void;
}

// 둥근 페이지 번호. 페이지가 많으면 현재 위치 주변 5개만 보여 줍니다.
export default function GuidePagination({ label, page, totalPages, onChange }: GuidePaginationProps) {
    if (totalPages <= 1) return null;
    const first = Math.max(1, Math.min(page - 2, totalPages - WINDOW + 1));
    const numbers = Array.from({ length: Math.min(WINDOW, totalPages) }, (_, index) => first + index);

    return (
        <nav aria-label={label} className="mt-15 flex justify-center gap-2">
            <button type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => onChange(page - 1)} className={`${buttonClass} text-[#6B7684]`}><ChevronLeft aria-hidden="true" className="size-4" /></button>
            {numbers.map((number) => <button key={number} type="button" aria-current={page === number ? "page" : undefined} onClick={() => onChange(number)} className={`${buttonClass} ${page === number ? "bg-[#00CBA8] text-white" : "text-[#6B7684] hover:bg-[#F4F7F6]"}`}>{number}</button>)}
            <button type="button" aria-label="다음 페이지" disabled={page === totalPages} onClick={() => onChange(page + 1)} className={`${buttonClass} text-[#6B7684]`}><ChevronRight aria-hidden="true" className="size-4" /></button>
        </nav>
    );
}
