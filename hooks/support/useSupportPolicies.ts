import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getSupportPolicies, getSupportPolicy, SupportApiError } from "@/api/support/support.api";
import type { SupportListParams } from "@/types/support/support.type";

// 목록 조회. 페이지를 넘길 때는 다음 결과가 올 때까지 이전 목록을 보여줍니다.
export function useSupportPolicies(params: SupportListParams, enabled = true) {
    return useQuery({
        queryKey: ["support-policies", params],
        queryFn: ({ signal }) => getSupportPolicies(params, signal),
        placeholderData: keepPreviousData,
        enabled,
        retry: 1,
    });
}

// 상세 조회. 없는 정책(404)은 다시 시도하지 않습니다.
export function useSupportPolicy(policyId: number, enabled = true) {
    return useQuery({
        queryKey: ["support-policy", policyId],
        queryFn: ({ signal }) => getSupportPolicy(policyId, signal),
        enabled,
        retry: (count, error) => !(error instanceof SupportApiError && error.status === 404) && count < 1,
    });
}
