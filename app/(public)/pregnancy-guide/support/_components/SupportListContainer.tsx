"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Pagination from "@/app/(public)/community/_components/Pagination";
import { useSupportPolicies } from "@/hooks/support/useSupportPolicies";
import type { SupportListParams } from "@/types/support/support.type";
import { CATEGORY_LABELS, formatDate } from "./support-format";
import SupportFilters from "./SupportFilters";
import SupportPolicyCard from "./SupportPolicyCard";

const buttonClass = "mt-5 rounded-full bg-[#00BFA5] px-6 py-3 font-semibold text-white";

// 주소의 조건을 읽습니다. 잘못된 값은 기본값으로 바꿉니다.
function readParams(search: URLSearchParams): SupportListParams {
    const category = search.get("category") ?? "";
    const page = Number(search.get("page"));
    const medical = search.get("medical") === "true";
    return {
        medical,
        category: !medical && category in CATEGORY_LABELS ? (category as SupportListParams["category"]) : "",
        region: search.get("region") ?? "",
        keyword: (search.get("keyword") ?? "").slice(0, 50),
        sort: search.get("sort") === "DEADLINE" ? "DEADLINE" : "LATEST",
        page: Number.isInteger(page) && page > 0 ? page : 1,
    };
}

// 목록 화면. 검색 조건을 주소에 저장해, 상세에서 뒤로 와도 유지됩니다.
export default function SupportListContainer() {
    const router = useRouter();
    const pathname = usePathname();
    const params = readParams(useSearchParams());
    const { data, isPending, isError, isPlaceholderData, refetch } = useSupportPolicies(params);
    const policies = data?.items ?? [];
    // 화면에 보이는 정책 중 가장 최근에 수집한 시각
    const lastSyncedAt = policies.map((policy) => policy.lastSyncedAt).sort().at(-1);

    // 조건을 바꾸면 1페이지부터 다시 봅니다.
    function changeParams(changes: Partial<SupportListParams>) {
        const next = { ...params, page: 1, ...changes };
        const query = new URLSearchParams();
        if (next.category) query.set("category", next.category);
        if (next.medical) query.set("medical", "true");
        if (next.region) query.set("region", next.region);
        if (next.keyword) query.set("keyword", next.keyword);
        if (next.sort !== "LATEST") query.set("sort", next.sort);
        if (next.page > 1) query.set("page", String(next.page));
        router.push(query.size ? `${pathname}?${query}` : pathname, { scroll: changes.page !== undefined });
    }

    return (
        <>
            <SupportFilters params={params} onChange={changeParams} />
            {isPending && <p role="status" className="py-20 text-center text-[#85938A]">지원 정책을 불러오는 중...</p>}
            {isError && (
                <div role="alert" className="py-20 text-center">
                    <p className="text-lg font-semibold">지원 정책을 불러오지 못했어요.</p>
                    <button type="button" onClick={() => void refetch()} className={buttonClass}>다시 시도</button>
                </div>
            )}
            {!isError && data && (
                <section aria-label="지원 정책 목록" className={isPlaceholderData ? "opacity-60" : ""}>
                    <p role="status" className="mt-8 border-b border-[#CAD9CF] pb-3 text-sm text-[#85938A]">총 <strong className="text-[#00806E]">{data.total_count.toLocaleString("ko-KR")}</strong>건{lastSyncedAt && ` · 마지막 업데이트 ${formatDate(lastSyncedAt)}`}</p>
                    {policies.length > 0 ? (
                        <ul>{policies.map((policy) => <SupportPolicyCard key={policy.id} policy={policy} />)}</ul>
                    ) : (
                        <div className="py-20 text-center">
                            <p className="text-lg font-semibold">조건에 맞는 지원 정책이 없어요.</p>
                            <button type="button" onClick={() => router.push(pathname)} className={buttonClass}>조건 초기화</button>
                        </div>
                    )}
                    {data.total_count > data.limit && (
                        <div className="mt-8"><Pagination page={params.page} totalPages={data.total_pages} onChange={(page) => changeParams({ page })} /></div>
                    )}
                </section>
            )}
        </>
    );
}
