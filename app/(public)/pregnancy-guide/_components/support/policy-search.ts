import { useEffect, useState } from "react";
import type { SupportListParams, SupportSort } from "@/types/support/support.type";
import type { Interest, KeywordScope, LifeStage } from "./guide-meta";
import type { SearchFilters } from "./SearchPanel";

export const POLICY_PAGE_SIZE = 6;

// 화면의 선택값을 정부 데이터의 분류로 바꿉니다. "결혼"에 해당하는 분류는 없습니다.
const STAGE_CATEGORY: Partial<Record<LifeStage, SupportListParams["category"]>> = {
    "임신 준비": "PREPARATION", 임신: "PREGNANCY", 출산: "BIRTH", 육아: "CHILDCARE",
};
const INTEREST_FIELD: Record<Interest, string> = {
    주거지원: "주거·자립", 건강지원: "보건·의료", 생활지원: "생활안정", 교육지원: "보육·교육", 돌봄지원: "보호·돌봄", 여가지원: "문화·환경",
};
const SCOPE: Record<KeywordScope, SupportListParams["scope"]> = { 전체: "ALL", 제목: "TITLE", 내용: "CONTENT", 출처: "AGENCY" };

// 검색 조건을 지원 사업 API 조건으로 바꿉니다. 해당 분류가 없으면 null 입니다.
export function toPolicyParams({ stage, interests, sido, sigungu, scope, query }: SearchFilters, sort: SupportSort, page: number): SupportListParams | null {
    const category = stage ? STAGE_CATEGORY[stage] : "";
    if (category === undefined) return null;
    // 지역은 시·도와 시·군·구를 모두 골라야 적용됩니다. 시·군·구의 "전체"는 시·도 전체, 시·도의 "전체"는 전국입니다.
    const region = sido && sido !== "전체" && sigungu ? (sigungu === "전체" ? sido : `${sido} ${sigungu}`) : "";
    return {
        category, medical: false, region, keyword: query.trim().slice(0, 50), sort, page,
        fields: interests.map((item) => INTEREST_FIELD[item]), scope: SCOPE[scope], limit: POLICY_PAGE_SIZE,
    };
}

// 입력이 멈춘 뒤의 값만 돌려줍니다. (글자마다 서버를 부르지 않도록)
export function useDebounced<T>(value: T, delay = 300): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}
