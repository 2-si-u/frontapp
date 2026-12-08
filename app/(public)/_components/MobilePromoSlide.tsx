import Image from "next/image";
import PhoneFrame, { PHONE_SCREEN_WIDTH, toScreenSize } from "./PhoneFrame";

const SCREEN_SRC = "/assets/images/main/promo-mobile-home.png";
const CAPTURE_HEIGHT = 2672;
const IMAGE_HEIGHT = Math.round(toScreenSize(CAPTURE_HEIGHT));

// 캡처 맨 아래의 하단 메뉴바만 오려 내는 영역 (흰 막대 + 위로 솟은 홈 버튼)
const NAV_CLIPS = [
    `inset(${toScreenSize(2588)}px 0 0 0 round 20px 20px 0 0)`,
    `circle(${toScreenSize(36)}px at ${PHONE_SCREEN_WIDTH / 2}px ${toScreenSize(2598)}px)`,
];

// 앱 안내 영역(페이지 맨 아래)으로 부드럽게 이동합니다. 앱 스토어 주소가 생기면 링크로 바꿉니다.
const scrollToAppDownload = () => {
    document.getElementById("app-heading")?.closest("section")?.scrollIntoView({ behavior: "smooth" });
};

// 두 번째 슬라이드: 모바일 홍보. 왼쪽에 앱 홈 화면, 오른쪽에 소개 문구를 둡니다.
export default function MobilePromoSlide() {
    return (
        <div className="relative mx-auto h-full w-330">
            <PhoneFrame src={SCREEN_SRC} alt="NESTEP 모바일 홈 화면" captureHeight={CAPTURE_HEIGHT} className="absolute top-[186px] left-[150px] h-[640px]">
                {/* 실제 휴대폰처럼 하단 메뉴바가 화면 아래에 고정된 모습으로 겹칩니다. */}
                {NAV_CLIPS.map((clipPath) => (
                    <Image
                        key={clipPath}
                        src={SCREEN_SRC}
                        alt=""
                        width={PHONE_SCREEN_WIDTH}
                        height={IMAGE_HEIGHT}
                        unoptimized
                        draggable={false}
                        className="absolute bottom-0 left-0 max-w-none"
                        style={{ clipPath }}
                    />
                ))}
            </PhoneFrame>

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
