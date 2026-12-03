import { GuideNotice, GuideSteps, GuideTable } from "./GuideBlocks";

// 배송 조건 문구는 시안(product.png)의 예시 값
export default function ShippingGuide() {
    return (
        <div className="px-3">
            <h2 className="text-[32px] font-bold text-[#2A4B43]">배송 안내</h2>
            <p className="mt-4 mb-10 text-[15px] text-bs-sub">주문부터 도착까지, 배송에 필요한 정보를 확인해 주세요.</p>
            <GuideNotice tone="mint" title="기다리는 마음까지 생각한 배송" lines={["배송 방법·배송비·예상 일정을 한눈에 확인하세요.", "아래 배송 조건은 디자인 예시입니다. 운영 정책에 맞게 수정해 주세요."]} />

            <h3 className="mt-11 mb-6 text-[22px] font-bold text-[#2A4B43]">배송 진행 과정</h3>
            <GuideSteps steps={[["주문 확인", "결제와 주문 내역 확인"], ["상품 준비", "포장 및 출고 준비"], ["배송 시작", "운송장으로 위치 확인"], ["배송 완료", "포근함이 도착했어요"]]} />

            <div className="mt-11">
                <GuideTable title="배송 기본 정보" rows={[
                    ["배송 방법", "택배 배송"],
                    ["배송 지역", "전국 배송 · 일부 도서산간 지역 제외 가능"],
                    ["배송비", "3,000원 / 50,000원 이상 구매 시 무료 배송 (예시)"],
                    ["배송 기간", "결제 완료 후 영업일 기준 2~5일 (예시)"],
                    ["추가 배송비", "제주·도서산간 지역은 추가 비용이 발생할 수 있어요."],
                ]} />
            </div>

            <div className="mt-13">
                <GuideNotice title="배송 전 꼭 확인해 주세요" lines={["주소 변경은 출고 전에 문의해 주세요. 출고 후에는 변경이 어려울 수 있어요.", "주말·공휴일, 주문량 증가 및 택배사 사정에 따라 배송이 지연될 수 있어요."]} />
            </div>
        </div>
    );
}
