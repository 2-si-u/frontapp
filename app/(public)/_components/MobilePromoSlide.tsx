import PhoneFrame from "./PhoneFrame";

// 앱 홈 화면 전체 캡처(1080×2246). 상태바(9:41)와 하단 메뉴바까지 한 장에 들어 있어 따로 겹치지 않습니다.
const SCREEN_SRC = "/assets/images/main/promo-mobile-home-v6.jpg";
const CAPTURE_HEIGHT = 749; // 캡처 폭 360 기준 높이

// 앱 안내 영역(페이지 맨 아래)으로 부드럽게 이동합니다. 앱 스토어 주소가 생기면 링크로 바꿉니다.
const scrollToAppDownload = () => {
    document.getElementById("app-heading")?.closest("section")?.scrollIntoView({ behavior: "smooth" });
};

// 모바일 홍보: 왼쪽에 앱 홈 화면, 오른쪽에 소개 문구를 둡니다.
export default function MobilePromoSlide() {
    return (
        <div className="relative mx-auto h-full w-330">
            <PhoneFrame src={SCREEN_SRC} alt="NESTEP 모바일 홈 화면" captureHeight={CAPTURE_HEIGHT} className="absolute top-[186px] left-[150px] h-[640px]" />

            <div className="absolute top-[369px] left-[660px]">
                <p className="text-[56px] leading-[75px] font-bold tracking-[-0.065em] whitespace-nowrap text-ink">
                    편안한 임신 육아도<br />
                    <span className="text-primary">NESTEP</span>과 함께
                </p>
                <p className="mt-5 text-[20px] leading-[33px] tracking-[-0.02em] text-mute">당신을 위한 임신&amp;출산&amp;육아 어플</p>
                <button
                    type="button"
                    onClick={scrollToAppDownload}
                    className="mt-9 flex h-14 w-60 cursor-pointer items-center justify-center rounded-pill bg-primary text-title font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    앱 설치하기
                </button>
            </div>
        </div>
    );
}
