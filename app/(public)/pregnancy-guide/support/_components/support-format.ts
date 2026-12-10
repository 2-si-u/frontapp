import type { SupportCategory, SupportPolicyItem } from "@/types/support/support.type";

export const CATEGORY_LABELS: Record<SupportCategory, string> = {
    PREGNANCY: "임신",
    BIRTH: "출산",
    CHILDCARE: "육아",
    PREPARATION: "난임·임신 준비",
};

// 담당 기관명이 이 이름으로 시작하는 지자체 정책을 찾습니다.
export const REGIONS = [
    "서울특별시", "부산광역시", "대구광역시", "인천광역시", "대전광역시", "울산광역시", "세종특별자치시", "경기도",
    "강원특별자치도", "충청북도", "충청남도", "전북특별자치도", "전남광주통합특별시", "경상북도", "경상남도", "제주특별자치도",
];

const DEADLINE_SOON_DAYS = 7;
const NEW_DAYS = 30;

// 날짜·시각 문자열을 한국 날짜로 표시합니다.
export function formatDate(value: string): string {
    return new Date(value).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });
}

// 마감이 7일 이내면 "D-3" 같은 표시를, 아니면 null 을 돌려줍니다.
export function deadlineBadge(endDate: string | null): string | null {
    if (!endDate) return null;
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
    const days = Math.round((Date.parse(endDate) - Date.parse(today)) / 86_400_000);
    if (days < 0 || days > DEADLINE_SOON_DAYS) return null;
    return days === 0 ? "오늘 마감" : `D-${days}`;
}

// 원본에 등록된 지 30일 이내면 신규 정책입니다.
export function isNewPolicy(createdAt: string | null): boolean {
    return createdAt !== null && Date.now() - Date.parse(createdAt) <= NEW_DAYS * 86_400_000;
}

// 신청 시작일이 아직 오지 않았으면 예정 사업입니다.
export function isUpcoming(startDate: string | null): boolean {
    if (!startDate) return false;
    return startDate > new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

// 신청 기간은 원문을 우선 보여줍니다.
export function periodText(policy: SupportPolicyItem): string {
    if (policy.applyPeriodText) return policy.applyPeriodText;
    if (policy.applyStartDate && policy.applyEndDate) return `${policy.applyStartDate} ~ ${policy.applyEndDate}`;
    return "공식 안내에서 확인";
}
