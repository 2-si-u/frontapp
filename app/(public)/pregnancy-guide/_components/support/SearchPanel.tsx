import { ChevronDown, RotateCw, Search } from "lucide-react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { REGIONS } from "../../support/_components/support-format";
import { cardBorder, focusRing, KEYWORD_SCOPES, type Interest, type KeywordScope, type LifeStage } from "./guide-meta";
import { DISTRICTS } from "./regions";

export interface SearchFilters {
    stage: LifeStage | null;
    interests: Interest[];
    sido: string;
    sigungu: string;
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

const fieldClass = "h-13 w-full rounded-full border border-[#E3E8E6] bg-white text-[15px] outline-none focus-visible:border-[#00CBA8] focus-visible:ring-2 focus-visible:ring-[#00CBA8]/20 disabled:cursor-not-allowed";

// 왼쪽에 128px 제목이 있는 한 줄
function Row({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="flex min-h-22.5 items-center border-b border-[#EEF2F0] py-4">
            <p className="w-32 shrink-0 pl-4 text-base font-bold">{title}</p>
            <div className="flex min-w-0 flex-1 items-center gap-2.5">{children}</div>
        </div>
    );
}

// 오른쪽에 화살표가 있는 알약 모양 선택 상자
function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <div className={`relative ${className}`}>
            <select {...props} className={`${fieldClass} appearance-none pr-12 pl-8`}>{children}</select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-4 right-5 size-5 text-[#6B7684]" />
        </div>
    );
}

// 지역·검색어를 고른 뒤 "검색하기"를 눌러 찾는 상세 검색 패널
export default function SearchPanel({ filters, resultCount, onChange, onReset, onSearch }: SearchPanelProps) {
    const { sido, sigungu, scope, query } = filters;

    return (
        <div id="guide-search-panel" className={`mt-6 rounded-[28px] px-4 ${cardBorder}`}>
            <Row title="지역">
                <Select aria-label="시·도" value={sido} onChange={(event) => onChange({ sido: event.target.value, sigungu: event.target.value === "전체" ? "전체" : "" })} className="flex-1">
                    <option value="">시·도</option>
                    <option value="전체">전체</option>
                    {REGIONS.map((item) => <option key={item} value={item}>{item}</option>)}
                </Select>
                <Select aria-label="시·군·구" value={sigungu} disabled={!sido} onChange={(event) => onChange({ sigungu: event.target.value })} className="flex-1">
                    <option value="">시·군·구</option>
                    {sido && <option value="전체">전체</option>}
                    {DISTRICTS[sido]?.map((item) => <option key={item} value={item}>{item}</option>)}
                </Select>
            </Row>
            <Row title="검색">
                <Select aria-label="검색 범위" value={scope} onChange={(event) => onChange({ scope: event.target.value as KeywordScope })} className="w-50 shrink-0">
                    {KEYWORD_SCOPES.map((item) => <option key={item} value={item}>{item}</option>)}
                </Select>
                <div className="relative flex-1">
                    <Search aria-hidden="true" className="pointer-events-none absolute top-4 left-6 size-5 text-[#A3ACB7]" />
                    <input aria-label="키워드" type="search" value={query} onChange={(event) => onChange({ query: event.target.value })} onKeyDown={(event) => { if (event.key === "Enter") onSearch(); }} placeholder="예) 바우처, 엽산, 육아휴직" className={`${fieldClass} pr-5 pl-13 placeholder:text-[#A3ACB7]`} />
                </div>
            </Row>
            <div className="flex min-h-22 items-center justify-end">
                <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={onReset} className={`inline-flex h-11.5 items-center gap-2 rounded-full bg-[#F4F7F6] px-5 text-[15px] font-bold text-[#4E5968] ${focusRing}`}><RotateCw aria-hidden="true" className="size-4" />초기화</button>
                    <button type="button" onClick={onSearch} className={`inline-flex h-11.5 items-center gap-2 rounded-full bg-[#14C9A0] px-6 text-[15px] font-bold text-white ${focusRing}`}><Search aria-hidden="true" className="size-4" />검색하기<span className="rounded-full bg-white/25 px-2.5 py-0.5 text-[13px]">{resultCount.toLocaleString("ko-KR")}건</span></button>
                </div>
            </div>
        </div>
    );
}
