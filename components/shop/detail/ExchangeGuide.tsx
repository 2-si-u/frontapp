import Link from "next/link";
import { GuideNotice, GuideSteps, GuideTable } from "./GuideBlocks";

const CASES: [title: string, lines: string[]][] = [
    ["교환·반품이 가능한 경우", ["수령 후 안내된 접수 기간 이내인 상품", "사용하지 않고 상품 상태가 유지된 경우", "오배송·불량은 사진과 함께 접수해 주세요."]],
    ["교환·반품이 어려울 수 있는 경우", ["사용·세탁으로 상품 가치가 훼손된 경우", "고객 사유로 구성품이 분실된 경우", "접수 전 상품 상태를 먼저 확인해 주세요."]],
];

// 교환·반품 조건 문구는 시안(product.png)의 예시 값
export default function ExchangeGuide() {
    return (
        <div className="px-3">
            <h2 className="mb-12 text-[32px] font-bold text-[#2A4B43]">교환·반품 신청 절차</h2>
            <GuideSteps tone="mint" steps={[["신청 접수", "주문 내역에서 접수"], ["안내 확인", "상품 상태·회수 일정 확인"], ["상품 보내기", "구성품과 함께 안전하게 포장"], ["처리 완료", "검수 후 교환 또는 환불"]]} />

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
                {CASES.map(([title, lines]) => (
                    <article key={title} className="rounded-3xl bg-[#F8F8F6] px-8 py-10 text-[#2A4B43] md:px-16">
                        <h3 className="text-xl font-bold">{title}</h3>
                        <ul className="mt-6 space-y-4 text-sm">{lines.map((l) => <li key={l}>• {l}</li>)}</ul>
                    </article>
                ))}
            </div>

            <div className="mt-18">
                <GuideTable title="비용 및 접수 안내" rows={[
                    ["단순 변심", "왕복 배송비 고객 부담 · 금액은 운영 정책에 따라 안내"],
                    ["불량·오배송", "판매자 확인 후 배송비 부담 없이 처리"],
                    ["접수 방법", "마이페이지 → 주문 내역 → 교환·반품 신청"],
                    ["반송 주소", "접수 완료 후 안내되는 주소로 보내 주세요."],
                ]} />
            </div>

            <div className="mt-20">
                <GuideNotice title="접수 전에 먼저 확인해 주세요" lines={["상품 상태와 포장 구성품을 확인하고, 문의를 통해 교환·반품을 접수해 주세요.", "※ 아래 내용은 디자인 예시입니다. 기간·비용·조건은 실제 운영 정책으로 교체해 주세요."]} />
            </div>

            <div className="mt-11 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-bs-mint px-8 py-8 text-white md:px-16">
                <div>
                    <p className="text-xl font-bold">엄마의 오늘에, 아기의 포근한 내일</p>
                    <p className="mt-3 text-[11px] opacity-90">NESTEP BABY SHOP</p>
                </div>
                <Link href="/shop" className="text-sm font-bold hover:underline">베이비샵 둘러보기</Link>
            </div>
        </div>
    );
}
