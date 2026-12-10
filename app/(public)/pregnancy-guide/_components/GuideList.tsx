"use client";

import { ChevronDown, Search } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useSupportPolicies } from "@/hooks/support/useSupportPolicies";
import type { SupportListParams } from "@/types/support/support.type";
import type { GuideArticle, GuideCategory } from "@/types/pregnancy-guide/pregnancy-guide.type";
import Chip from "./support/Chip";
import GuideCard from "./support/GuideCard";
import { ARTICLE_TAGS, CATEGORY_STYLE, focusRing } from "./support/guide-meta";
import GuidePagination from "./support/GuidePagination";
import PolicySection from "./support/PolicySection";
import { toPolicyParams, useDebounced } from "./support/policy-search";
import SearchPanel, { type SearchFilters } from "./support/SearchPanel";

const categories: ("전체" | GuideCategory)[] = ["전체", "임신 준비", "임신 생활", "출산 준비", "지원 혜택"];
const pageSize = 6;
const emptyFilters: SearchFilters = { stage: null, interests: [], scope: "전체", query: "" };
const countParams: SupportListParams = { category: "", medical: false, region: "", keyword: "", sort: "LATEST", page: 1, limit: 1 };

// 안내 글이 검색 조건(생애주기·관심분야·키워드)에 맞는지 확인합니다.
function matches(article: GuideArticle, { stage, interests, scope, query }: SearchFilters) {
    const tags = ARTICLE_TAGS[article.id];
    if (stage && !tags?.stages.includes(stage)) return false;
    if (interests.length > 0 && !interests.some((item) => tags?.interests.includes(item))) return false;

    const texts = {
        제목: [article.title],
        내용: [article.summary, ...article.sections.flatMap((section) => [section.title, ...section.content])],
        출처: [article.source.name],
    };
    const target = scope === "전체" ? Object.values(texts).flat() : texts[scope];
    return target.join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}

// 검색창, 카테고리, 상세 검색과 목록 하나. "전체·지원 혜택"은 지원 사업, 나머지 분류는 안내 글을 보여 줍니다.
export default function GuideList({ articles }: { articles: GuideArticle[] }) {
    const [category, setCategory] = useState<(typeof categories)[number]>("전체");
    const [draft, setDraft] = useState<SearchFilters>(emptyFilters); // 고르는 중인 조건
    const [applied, setApplied] = useState<SearchFilters>(emptyFilters); // 검색하기로 확정한 조건
    const [panelOpen, setPanelOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [openId, setOpenId] = useState<string | null>(null);
    const listRef = useRef<HTMLDivElement>(null);

    const showPolicies = category === "전체" || category === "지원 혜택";
    const policyParams = toPolicyParams(applied, "LATEST", page);
    const policies = useSupportPolicies(policyParams ?? countParams, showPolicies && policyParams !== null);

    // "검색하기" 버튼에 보여 줄, 지금 고른 조건의 결과 수
    const preview = toPolicyParams(useDebounced(draft), "LATEST", 1);
    const previewResult = useSupportPolicies(preview ? { ...preview, limit: 1 } : countParams, panelOpen && preview !== null);
    const previewCount = preview ? (previewResult.data?.total_count ?? 0) : 0;

    // 칩의 개수: 전체·지원 혜택은 지원 사업 수, 나머지는 안내 글 수
    const allPolicies = useSupportPolicies(countParams);
    function chipCount(item: (typeof categories)[number]) {
        return item === "전체" || item === "지원 혜택" ? (allPolicies.data?.total_count ?? 0) : articles.filter((article) => article.category === item).length;
    }

    const filtered = articles.filter((article) => article.category === category && matches(article, applied));
    const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

    // 목록 위치를 처음으로 되돌립니다.
    function resetPosition() {
        setPage(1);
        setOpenId(null);
    }

    // 고른 조건을 확정해, 전체에서 맞는 정보를 보여 줍니다.
    function search() {
        setApplied(draft);
        setCategory("전체");
        resetPosition();
        listRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    // 위쪽 검색창에서 Enter 를 누르면 검색합니다.
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        search();
    }

    // 모든 조건을 처음 상태로 되돌립니다.
    function reset() {
        setDraft(emptyFilters);
        setApplied(emptyFilters);
        setCategory("전체");
        resetPosition();
    }

    return (
        <section aria-labelledby="guide-search-title" className="mt-18">
            <div className="flex items-center justify-between gap-6">
                <h2 id="guide-search-title" className="text-[26px] font-bold">어떤 정보가 필요하세요?</h2>
                <form role="search" onSubmit={handleSubmit} className="relative w-127">
                    <Search aria-hidden="true" className="pointer-events-none absolute top-4 left-6 size-6 text-[#A3ACB7]" />
                    <input aria-label="정보와 지원 혜택 검색" type="search" value={draft.query} onChange={(event) => setDraft({ ...draft, query: event.target.value })} placeholder="검색어를 입력하고 Enter 를 눌러 주세요" className="h-14 w-full rounded-2xl border border-[#E3E8E6] bg-white pr-5 pl-20 text-[15px] outline-none placeholder:text-[#A3ACB7] focus-visible:border-[#00CBA8] focus-visible:ring-2 focus-visible:ring-[#00CBA8]/20" />
                </form>
            </div>

            <div className="mt-7 flex items-center justify-between gap-4">
                <div role="group" aria-label="정보 분류" className="flex gap-2.5">
                    {categories.map((item) => (
                        <Chip key={item} variant="category" selected={category === item} onClick={() => { setCategory(item); resetPosition(); }}>
                            {item !== "전체" && <span aria-hidden="true" className={`flex size-6 items-center justify-center rounded-full text-xs ${CATEGORY_STYLE[item].tone}`}>{CATEGORY_STYLE[item].icon}</span>}
                            {item}
                            <span className="text-[13px] font-medium opacity-60">{chipCount(item).toLocaleString("ko-KR")}</span>
                        </Chip>
                    ))}
                </div>
                <button type="button" aria-expanded={panelOpen} aria-controls="guide-search-panel" onClick={() => setPanelOpen(!panelOpen)} className={`mr-9 inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#F4F7F6] px-4 text-[13px] font-bold text-[#6B7684] ${focusRing}`}>
                    {panelOpen ? "상세정보 닫기" : "상세정보 열기"}<ChevronDown aria-hidden="true" className={`size-4 ${panelOpen ? "rotate-180" : ""}`} />
                </button>
            </div>

            {panelOpen && <SearchPanel filters={draft} resultCount={previewCount} onChange={(changes) => setDraft((current) => ({ ...current, ...changes }))} onReset={reset} onSearch={search} />}

            <div ref={listRef} className="mt-12 scroll-mt-24">
                {showPolicies ? (
                    <PolicySection
                        result={policies} unavailable={policyParams === null} page={page}
                        onPage={setPage}
                    />
                ) : (
                    <>
                        <h3 role="status" className="sr-only">{category} {filtered.length}건</h3>
                        <div className={filtered.length > 0 ? "border-b border-[#E8ECEB]" : undefined}>
                            {visible.map((article) => <GuideCard key={article.id} article={article} open={openId === article.id} onToggle={() => setOpenId(openId === article.id ? null : article.id)} />)}
                            {filtered.length === 0 && (
                                <div className="rounded-[28px] border border-[#CFCFCF] bg-white py-16 text-center">
                                    <p className="text-[19px] font-bold">일치하는 정보가 없어요.</p>
                                    <button type="button" onClick={reset} className={`mt-5 h-11 rounded-full bg-[#F4F7F6] px-6 text-[15px] font-bold text-[#0E9F7E] ${focusRing}`}>전체 정보 보기</button>
                                </div>
                            )}
                        </div>
                        <GuidePagination label="정보 목록 페이지" page={page} totalPages={Math.ceil(filtered.length / pageSize)} onChange={(value) => { setPage(value); setOpenId(null); }} />
                    </>
                )}
            </div>
        </section>
    );
}
