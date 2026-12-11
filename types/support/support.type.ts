// 백엔드 지원 정책 API(/support-policies)의 응답 형식입니다.
export type SupportCategory = "PREPARATION" | "PREGNANCY" | "BIRTH" | "CHILDCARE";
export type SupportSort = "LATEST" | "DEADLINE";
export type ApplyPeriodType = "PERIOD" | "ALWAYS" | "UNTIL_BUDGET" | "UNKNOWN";

export interface SupportPolicyItem {
    id: number;
    title: string;
    category: SupportCategory;
    summary: string | null;
    agency: string | null;
    applyPeriodType: ApplyPeriodType;
    applyPeriodText: string | null;
    applyStartDate: string | null;
    applyEndDate: string | null;
    sourceUpdatedAt: string | null;
    sourceCreatedAt: string | null;
    lastSyncedAt: string;
}

export interface SupportPolicyDetail extends SupportPolicyItem {
    source: string;
    serviceField: string | null;
    content: string | null;
    target: string | null;
    eligibility: string | null;
    amountText: string | null;
    applyMethod: string | null;
    contact: string | null;
    region: string | null;
    applyUrl: string | null;
    sourceUrl: string | null;
}

export interface SupportPolicyPage {
    total_count: number;
    total_pages: number;
    offset: number;
    limit: number;
    items: SupportPolicyItem[] | null;
}

export interface SupportListParams {
    category: SupportCategory | "";
    medical: boolean;
    fields?: string[];
    scope?: "ALL" | "TITLE" | "CONTENT" | "AGENCY";
    limit?: number;
    region: string;
    keyword: string;
    sort: SupportSort;
    page: number;
}
