"use client";

import { Search } from "lucide-react";
import type { FormEvent } from "react";
import type { SupportCategory, SupportListParams, SupportSort } from "@/types/support/support.type";
import { CATEGORY_LABELS, REGIONS } from "./support-format";

interface SupportFiltersProps {
    params: SupportListParams;
    onChange: (changes: Partial<SupportListParams>) => void;
}

const categories: (SupportCategory | "")[] = ["", ...(Object.keys(CATEGORY_LABELS) as SupportCategory[])];
const fieldClass = "h-12 rounded-xl border border-[#DDE7E1] bg-white px-4 text-base outline-none focus-visible:border-[#00BFA5] focus-visible:ring-2 focus-visible:ring-[#00BFA5]/20";

const chipClass = "rounded-full px-5 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00BFA5]";
const activeChip = "bg-[#00BFA5] text-white";
const idleChip = "bg-[#F4F7F5] text-[#61766D] hover:bg-[#E6F5ED]";

// 검색어, 지역, 정렬, 카테고리를 고르는 영역
export default function SupportFilters({ params, onChange }: SupportFiltersProps) {
    // 검색 버튼이나 Enter 로 검색어를 반영합니다.
    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        onChange({ keyword: String(new FormData(event.currentTarget).get("keyword") ?? "").trim() });
    }

    return (
        <div className="mt-8">
            <div className="flex flex-col gap-3 lg:flex-row">
                <form role="search" onSubmit={handleSearch} className="flex flex-1 gap-2">
                    <label htmlFor="support-keyword" className="sr-only">지원 정책 검색</label>
                    {/* key: 주소의 검색어가 바뀌면 입력칸도 새 값으로 다시 그립니다. */}
                    <input key={params.keyword} id="support-keyword" name="keyword" type="search" maxLength={50} defaultValue={params.keyword} placeholder="정책 이름, 대상, 기관 검색" className={`${fieldClass} min-w-0 flex-1`} />
                    <button type="submit" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-[#00BFA5] px-5 font-semibold text-white hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00BFA5]"><Search aria-hidden="true" className="size-4" />검색</button>
                </form>
                <select aria-label="지역" value={params.region} onChange={(event) => onChange({ region: event.target.value })} className={fieldClass}>
                    <option value="">전체 지역</option>
                    {REGIONS.map((region) => <option key={region} value={region}>{region}</option>)}
                </select>
                <select aria-label="정렬" value={params.sort} onChange={(event) => onChange({ sort: event.target.value as SupportSort })} className={fieldClass}>
                    <option value="LATEST">최신 등록순</option>
                    <option value="DEADLINE">마감 임박순</option>
                </select>
            </div>
            <div role="group" aria-label="카테고리" className="mt-4 flex flex-wrap gap-2">
                {categories.map((category) => {
                    const active = !params.medical && params.category === category;
                    return (
                        <button key={category || "ALL"} type="button" aria-pressed={active} onClick={() => onChange({ category, medical: false })} className={`${chipClass} ${active ? activeChip : idleChip}`}>
                            {category ? CATEGORY_LABELS[category] : "전체"}
                        </button>
                    );
                })}
                <button type="button" aria-pressed={params.medical} onClick={() => onChange({ category: "", medical: true })} className={`${chipClass} ${params.medical ? activeChip : idleChip}`}>의료비</button>
            </div>
            {params.region && <p className="mt-3 text-sm text-[#85938A]">담당 기관이 {params.region}인 정책만 보여줍니다. 전국 단위 정책은 &lsquo;전체 지역&rsquo;에서 확인하세요.</p>}
        </div>
    );
}
