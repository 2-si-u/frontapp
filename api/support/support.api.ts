import type { ApiResponseDTO } from "@/types/common/common.type";
import type { SupportListParams, SupportPolicyDetail, SupportPolicyPage } from "@/types/support/support.type";

export const SUPPORT_PAGE_SIZE = 10;

// HTTP 상태 코드를 함께 담는 오류. 404(없는 정책)를 구분할 때 씁니다.
export class SupportApiError extends Error {
    constructor(message: string, readonly status: number) {
        super(message);
    }
}

// 공개 API 를 호출해 data 만 꺼냅니다.
const requestSupport = async <T>(path: string, signal?: AbortSignal): Promise<T> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}${path}`, { cache: "no-store", signal });
    if (!response.ok) throw new SupportApiError(`지원 정책 조회 실패: ${response.status}`, response.status);
    const body: ApiResponseDTO<T> = await response.json();
    if (!body.success || !body.data) throw new SupportApiError(body.message, response.status);
    return body.data;
};

// 지원 정책 목록. 비어 있는 조건은 보내지 않습니다.
export const getSupportPolicies = (params: SupportListParams, signal?: AbortSignal) => {
    const query = new URLSearchParams({
        sort: params.sort,
        offset: String((params.page - 1) * (params.limit ?? SUPPORT_PAGE_SIZE)),
        limit: String(params.limit ?? SUPPORT_PAGE_SIZE),
    });
    if (params.category) query.set("category", params.category);
    if (params.medical) query.set("medical", "true");
    params.fields?.forEach((field) => query.append("field", field));
    if (params.scope) query.set("scope", params.scope);
    if (params.region) query.set("region", params.region);
    if (params.keyword) query.set("keyword", params.keyword);
    return requestSupport<SupportPolicyPage>(`/support-policies?${query}`, signal);
};

// 지원 정책 상세
export const getSupportPolicy = (policyId: number, signal?: AbortSignal) =>
    requestSupport<SupportPolicyDetail>(`/support-policies/${policyId}`, signal);
