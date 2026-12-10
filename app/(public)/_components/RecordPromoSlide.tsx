import PhoneFrame from "./PhoneFrame";

// 세 번째 슬라이드: 기록 홍보. 왼쪽에 소개 문구, 오른쪽에 겹친 휴대폰 두 대를 둡니다.
// 위의 모바일 홍보와 좌우가 엇갈리게 배치합니다. 0.8배 축소 후 화면에서 문구는 위 휴대폰 왼쪽 선, 휴대폰은 위 문구 시작선에 맞습니다.
export default function RecordPromoSlide() {
    return (
        <div className="relative mx-auto h-full w-330">
            {/* 뒤쪽 휴대폰(증상 기록 상세)을 먼저 그려 앞쪽 휴대폰 아래에 깔리게 합니다. */}
            <PhoneFrame
                src="/assets/images/main/promo-symptom-detail.png"
                alt="NESTEP 증상 기록 상세 화면"
                captureHeight={1778}
                className="absolute top-[206px] left-[890px] h-[600px]"
            />
            <PhoneFrame
                src="/assets/images/main/promo-symptom-write.png"
                alt="NESTEP 증상 일지 작성 화면"
                captureHeight={2038}
                className="absolute top-[186px] left-[660px] h-[640px]"
            />

            <div className="absolute top-[322px] left-[150px]">
                <p className="text-[56px] leading-[75px] font-bold tracking-[-0.065em] whitespace-nowrap text-ink">
                    아기와 엄마 건강을<br />
                    기록하고 관리
                </p>
                <p className="mt-9 text-[20px] leading-[33px] tracking-[-0.02em] text-mute">
                    오늘 컨디션을 남기고 싶다면?<br />
                    증상 일지에서 컨디션, 증상, 강도, 메모를<br />
                    기록해 보세요.<br />
                    지난 기록을 다시 확인하고,<br />
                    다음 진료 때 의료진에게 보여 줄 수 있어요.
                </p>
            </div>
        </div>
    );
}
