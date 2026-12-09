import { RotateCw, Search, X } from "lucide-react";
import type { ReactNode } from "react";
import Chip from "./Chip";
import { cardBorder, focusRing, INTERESTS, KEYWORD_SCOPES, LIFE_STAGES, type Interest, type KeywordScope, type LifeStage } from "./guide-meta";

export interface SearchFilters {
    stage: LifeStage | null;
    interests: Interest[];
    scope: KeywordScope;
    query: string;
}

interface SearchPanelProps {
    filters: SearchFilters;
    resultCount: number;
    onChange: (changes: Partial<SearchFilters>) => void;
    onReset: () => void;
    onSearch: () => void;
}

const fieldClass = "h-11 rounded-full border-[1.5px] border-[#E3E8E6] bg-white text-[15px] outline-none focus-visible:border-[#00CBA8] focus-visible:ring-2 focus-visible:ring-[#00CBA8]/20";

// 왼쪽에 128px 제목이 있는 한 줄
function Row({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="flex items-center min-h-20 border-b border-[#EEF2F0] py-3">
            <p className="w-32 shrink-0 text-base font-bold">{title}</p>
            <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
        </div>
    );
}

// 생애주기·관심분야·키워드를 고른 뒤 "검색하기"를 눌러 찾는 상세 검색 패널
export default function SearchPanel({ filters, resultCount, onChange, onReset, onSearch }: SearchPanelProps) {
    const { stage, interests, scope, query } = filters;
    // 적용된 조건과, 각 조건을 지우는 방법
    const applied = [
        ...(stage ? [{ label: stage, remove: () => onChange({ stage: null }) }] : []),
        ...interests.map((item) => ({ label: item, remove: () => onChange({ interests: interests.filter((value) => value !== item) }) })),
        ...(query.trim() ? [{ label: `키워드: ${query.trim()}`, remove: () => onChange({ query: "" }) }] : []),
    ];

    return (
        <div id="guide-search-panel" className={`mt-6 rounded-[28px] px-4 py-1 ${cardBorder}`}>
            <Row title="생애주기">
                {LIFE_STAGES.map((item) => <Chip key={item} showCheck selected={stage === item} onClick={() => onChange({ stage: stage === item ? null : item })}>{item}</Chip>)}
            </Row>
            <Row title="관심분야">
                {INTERESTS.map((item) => <Chip key={item} showCheck selected={interests.includes(item)} onClick={() => onChange({ interests: interests.includes(item) ? interests.filter((value) => value !== item) : [...interests, item] })}>{item}</Chip>)}
                <span className="ml-2 text-[13px] text-[#98A2AE]">· 중복 선택 가능</span>
            </Row>
            <Row title="키워드">
                <select aria-label="검색 범위" value={scope} onChange={(event) => onChange({ scope: event.target.value as KeywordScope })} className={`${fieldClass} w-50 px-5`}>
                    {KEYWORD_SCOPES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <div className="relative flex-1">
                    <Search aria-hidden="true" className="pointer-events-none absolute top-3 left-5 size-5 text-[#A3ACB7]" />
                    <input aria-label="키워드" type="search" value={query} onChange={(event) => onChange({ query: event.target.value })} onKeyDown={(event) => { if (event.key === "Enter") onSearch(); }} placeholder="예) 바우처, 엽산, 육아휴직" className={`${fieldClass} w-full pr-5 pl-13 placeholder:text-[#A3ACB7]`} />
                </div>
            </Row>
            <div className="flex min-h-21 items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="w-32 shrink-0 text-[13px] font-bold text-[#6B7684]">적용된 조건</span>
                    {applied.length === 0 && <span className="text-[13px] text-[#98A2AE]">없음</span>}
                    {applied.map(({ label, remove }) => (
                        <button key={label} type="button" onClick={remove} aria-label={`${label} 조건 지우기`} className={`inline-flex h-8 items-center gap-1.5 rounded-full bg-[#00CBA8] px-3 text-[13px] font-bold text-white ${focusRing}`}>{label}<X aria-hidden="true" className="size-3.5" /></button>
                    ))}
                </div>
                <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={onReset} className={`inline-flex h-11 items-center gap-2 rounded-full bg-[#F4F7F6] px-5 text-[15px] font-medium text-[#4E5968] ${focusRing}`}><RotateCw aria-hidden="true" className="size-4" />초기화</button>
                    <button type="button" onClick={onSearch} className={`inline-flex h-11 items-center gap-2 rounded-full bg-[#14C9A0] px-6 text-[15px] font-bold text-white ${focusRing}`}><Search aria-hidden="true" className="size-4" />검색하기<span className="rounded-full bg-white/25 px-2.5 py-0.5 text-[13px]">{resultCount.toLocaleString("ko-KR")}건</span></button>
                </div>
            </div>
        </div>
    );
}
