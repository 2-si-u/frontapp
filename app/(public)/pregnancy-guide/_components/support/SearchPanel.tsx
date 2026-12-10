import { RotateCw, Search, X } from "lucide-react";
import type { ReactNode } from "react";
import Chip from "./Chip";
import { focusRing, INTERESTS, KEYWORD_SCOPES, LIFE_STAGES, type Interest, type KeywordScope, type LifeStage } from "./guide-meta";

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

const fieldClass = "h-10 rounded-full border border-[#E3E6E5] bg-white text-[15px] text-[#3F4A47] outline-none focus-visible:border-[#5CC9A9] focus-visible:ring-2 focus-visible:ring-[#5CC9A9]/20";

// 왼쪽에 128px 제목이 있는 한 줄
function Row({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="flex items-center min-h-18 border-b border-[#F1F3F2] py-4">
            <p className="w-28 shrink-0 text-[17px] font-bold text-[#2D3B37]">{title}</p>
            <div className="flex min-w-0 flex-1 items-center gap-2.5">{children}</div>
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
        <div id="guide-search-panel" className={`mt-6 rounded-[40px] border border-[#E3E6E5] bg-white px-6 py-1`}>
            <Row title="생애주기">
                {LIFE_STAGES.map((item) => <Chip key={item} showCheck selected={stage === item} onClick={() => onChange({ stage: stage === item ? null : item })}>{item}</Chip>)}
            </Row>
            <Row title="관심분야">
                {INTERESTS.map((item) => <Chip key={item} showCheck selected={interests.includes(item)} onClick={() => onChange({ interests: interests.includes(item) ? interests.filter((value) => value !== item) : [...interests, item] })}>{item}</Chip>)}
                <span className="ml-2 text-[13px] text-[#98A2AE]">· 중복 선택 가능</span>
            </Row>
            <Row title="키워드">
                <select aria-label="검색 범위" value={scope} onChange={(event) => onChange({ scope: event.target.value as KeywordScope })} className={`${fieldClass} w-45 px-5`}>
                    {KEYWORD_SCOPES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <div className="relative flex-1">
                    <Search aria-hidden="true" className="pointer-events-none absolute top-2.5 left-5 size-5 text-[#A3ACB7]" />
                    <input aria-label="키워드" type="search" value={query} onChange={(event) => onChange({ query: event.target.value })} onKeyDown={(event) => { if (event.key === "Enter") onSearch(); }} placeholder="예) 바우처, 엽산, 육아휴직" className={`${fieldClass} w-full pr-5 pl-13 placeholder:text-[#A3ACB7]`} />
                </div>
            </Row>
            <div className="flex min-h-20 items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="w-28 shrink-0 text-[13px] font-bold text-[#4E5A56]">적용된 조건</span>
                    {applied.length === 0 && <span className="text-[13px] text-[#98A2AE]">없음</span>}
                    {applied.map(({ label, remove }) => (
                        <button key={label} type="button" onClick={remove} aria-label={`${label} 조건 지우기`} className={`inline-flex h-7 items-center gap-1.5 rounded-full bg-[#5CC9A9] px-3 text-[13px] font-bold text-white ${focusRing}`}>{label}<X aria-hidden="true" className="size-3.5" /></button>
                    ))}
                </div>
                <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={onReset} className={`inline-flex h-10 items-center gap-2 rounded-full bg-[#F3F5F4] px-5 text-[15px] font-medium text-[#3F4A47] ${focusRing}`}><RotateCw aria-hidden="true" className="size-4" />초기화</button>
                    <button type="button" onClick={onSearch} className={`inline-flex h-10 items-center gap-2 rounded-full bg-[#5CC9A9] px-6 text-[15px] font-bold text-white ${focusRing}`}><Search aria-hidden="true" className="size-4" />검색하기<span className="rounded-full bg-white/30 px-2.5 py-0.5 text-[13px]">{resultCount.toLocaleString("ko-KR")}건</span></button>
                </div>
            </div>
        </div>
    );
}
