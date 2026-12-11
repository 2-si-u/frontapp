import { ArrowRight, ChevronDown, Heart } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { focusRing } from "./guide-meta";
import { useSavedGuide } from "./saved-guides";

export interface CardCell {
    title: string;
    content: ReactNode;
}

interface ExpandableCardProps {
    id: string;
    open: boolean;
    onToggle: () => void;
    tag: { label: string; tone: string };
    meta: ReactNode; // 태그 옆의 출처·표시
    title: string;
    summary: string | null;
    info?: string; // 접은 상태에서 요약 아래에 보여 주는 날짜 줄
    cells: CardCell[];
    footer: ReactNode;
    boxed?: boolean; // 접은 상태를 구분선 목록 대신 둥근 상자로 보여 줍니다.
    link?: { href: string; label: string; internal?: boolean }; // internal: 같은 창에서 사이트 안 이동
}

// 접으면 요약(구분선 목록 또는 둥근 상자), 펼치면 항목별 줄로 내용을 보여 주는 카드
export default function ExpandableCard({ id, open, onToggle, tag, meta, title, summary, info, cells, footer, link, boxed = false }: ExpandableCardProps) {
    const [saved, toggleSaved] = useSavedGuide(id);
    const linkClass = `inline-flex h-11 items-center gap-2 rounded-full bg-[#14C9A0] px-5 text-[15px] font-bold text-white ${focusRing}`;

    return (
        <article className={`bg-white ${open ? "rounded-[32px] border-2 border-[#BFEFDF] tracking-[0.03em]" : boxed ? "rounded-[28px] border border-[#CFCFCF] shadow-[0_6px_14px_rgba(27,35,48,0.04)]" : "border-t border-[#E8ECEB]"} ${open && !boxed ? "my-3" : ""}`}>
            <h4>
                <button id={`guide-trigger-${id}`} type="button" aria-expanded={open} aria-controls={`guide-content-${id}`} onClick={onToggle} className={`flex w-full items-center gap-5 rounded-[inherit] text-left ${open ? "min-h-39 py-6 pr-7 pl-17" : boxed ? "pt-7 pr-7 pb-5.5 pl-17 hover:bg-[#F4F7F6]" : "px-6 py-6 hover:bg-[#F4F7F6]"} ${focusRing}`}>
                    <span className="min-w-0 flex-1">
                        <span className={`flex flex-wrap items-center text-xs leading-5 text-[#98A2AE] ${boxed ? "gap-3" : "gap-2"}`}>
                            <span className={`rounded-full px-3 py-1 font-bold ${tag.tone}`}>{tag.label}</span>
                            {meta}
                        </span>
                        <span className={`${boxed && !open ? "mt-3" : "mt-4"} block text-[19px] leading-[1.45] font-bold text-[#1B2330]`}>{title}</span>
                        {summary && <span className={`${open ? "mt-1" : "mt-2"} line-clamp-2 text-[15px] leading-[1.6] text-[#6B7684]`}>{summary}</span>}
                        {!open && info && <span className={`${boxed ? "mt-0.5" : "mt-2"} line-clamp-1 text-[13px] leading-5 text-[#98A2AE]`}>{info}</span>}
                    </span>
                    {(open || boxed) && <span aria-hidden="true" className={`flex size-11 shrink-0 items-center justify-center rounded-full ${open ? "bg-[#14C9A0] text-white" : "bg-[#F4F7F6] text-[#6B7684]"}`}><ChevronDown className={`size-5 ${open ? "rotate-180" : ""}`} /></span>}
                </button>
            </h4>
            <div id={`guide-content-${id}`} role="region" aria-labelledby={`guide-trigger-${id}`} hidden={!open} className="px-8 pb-7">
                <dl className="mx-9 border-t border-[#CFCFCF]">
                    {cells.map((cell) => (
                        <div key={cell.title} className="grid grid-cols-[160px_1fr] gap-6 border-b border-[#EEF2F0] py-5">
                            <dt className="text-[15px] leading-7 font-bold">{cell.title}</dt>
                            <dd className="text-[15px] leading-7 break-words whitespace-pre-line text-[#4E5968]">{cell.content}</dd>
                        </div>
                    ))}
                </dl>
                <div className="mt-8 flex items-center justify-between gap-6">
                    <div className="text-[13px] text-[#98A2AE]">{footer}</div>
                    <div className="flex shrink-0 gap-2">
                        <button type="button" aria-pressed={saved} onClick={toggleSaved} className={`inline-flex h-11 items-center gap-2 rounded-full bg-[#F4F7F6] px-5 text-[15px] font-bold text-[#4E5968] ${focusRing}`}><Heart aria-hidden="true" className={`size-4 text-[#FFB4C2] ${saved ? "fill-[#FFB4C2]" : ""}`} />{saved ? "저장됨" : "저장하기"}</button>
                        {link && (link.internal
                            ? <Link href={link.href} className={linkClass}>{link.label}<ArrowRight aria-hidden="true" className="size-4" /></Link>
                            : <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{link.label}<ArrowRight aria-hidden="true" className="size-4" /><span className="sr-only"> (새 창)</span></a>)}
                    </div>
                </div>
            </div>
        </article>
    );
}
