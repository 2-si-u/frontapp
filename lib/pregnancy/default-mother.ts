import type { MyDashboardData } from "@/api/user/my-page.api";

// 임신 정보가 없어도 등록 화면에 머물 수 있는 주소입니다. 등록하려고 누른 버튼에만 씁니다.
export const REGISTER_PREGNANCY_HREF = "/pregnancies/new?register=1";

type LinkedMother = MyDashboardData["linked"][number];

// 직접 고른 산모(is_default)가 있으면 그 산모를, 없으면 가장 최근에 연결된 산모를 돌려줍니다.
export function pickDefaultMother(linked: LinkedMother[]): LinkedMother | undefined {
    const chosen = linked.find((item) => item.is_default);
    if (chosen) return chosen;

    const connectedAt = (item: LinkedMother) => (item.approved_at ? Date.parse(item.approved_at) : 0);
    return [...linked].sort((a, b) => connectedAt(b) - connectedAt(a) || b.id - a.id)[0];
}

// 내 임신 정보가 없는 보호자가 처음 보게 될 산모의 임신 ID입니다. 해당하지 않으면 null입니다.
export function defaultMotherPregnancyId(data: MyDashboardData): number | null {
    if (data.pregnancies.some((item) => item.active)) return null;
    return pickDefaultMother(data.linked)?.pregnancy.id ?? null;
}
