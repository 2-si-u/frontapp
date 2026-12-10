import Image from "next/image";
import PhoneFrame from "./PhoneFrame";

// 앱 홈 화면 전체 캡처(1080×2246). 상태바(9:41)와 하단 메뉴바까지 한 장에 들어 있어 따로 겹치지 않습니다.
const SCREEN_SRC = "/assets/images/main/promo-mobile-home-v6.jpg";
const CAPTURE_HEIGHT = 749; // 캡처 폭 360 기준 높이

// 휴대폰 주변에 떠 있는 장식 아기들: 오른쪽 위, 오른쪽 아래, 왼쪽 아래 순서입니다.
// 크기와 위치는 레퍼런스의 휴대폰 대비 비율을 따릅니다. 휴대폰(가로 150~466px) 테두리에 걸치고, 문구(750px)는 가리지 않습니다.
const BABIES = [
    { src: "/assets/images/main/promo-baby-3.png", width: 222, height: 222, position: "top-[108px] left-[354px]" },
    { src: "/assets/images/main/promo-baby-2.png", width: 311, height: 290, position: "top-[424px] left-[407px]" },
    { src: "/assets/images/main/promo-baby-1.png", width: 333, height: 277, position: "top-[490px] -left-[104px]" },
];

// 앱 안내 영역(페이지 맨 아래)으로 부드럽게 이동합니다. 앱 스토어 주소가 생기면 링크로 바꿉니다.
const scrollToAppDownload = () => {
    document.getElementById("app-heading")?.closest("section")?.scrollIntoView({ behavior: "smooth" });
};

// 모바일 홍보: 왼쪽에 앱 홈 화면, 오른쪽에 소개 문구를 둡니다.
export default function MobilePromoSlide() {
    return (
        <div className="relative mx-auto h-full w-330">
            {/* 휴대폰 뒤의 반투명 흰 도형(장식). 휴대폰보다 먼저 그려 뒤에 깔리고, 읽기·클릭 대상에서 제외합니다. */}
            <svg aria-hidden="true" viewBox="0 0 680 600" className="pointer-events-none absolute top-[206px] -left-[25px] h-[600px] w-[680px] fill-white/55">
                <path d="M370 12C488 18 548 108 596 196C652 296 692 392 628 482C566 570 452 548 352 566C240 586 118 604 52 520C-12 438 22 348 88 290C148 238 152 178 182 112C218 36 286 8 370 12Z" />
            </svg>
            <PhoneFrame src={SCREEN_SRC} alt="NESTEP 모바일 홈 화면" captureHeight={CAPTURE_HEIGHT} className="absolute top-[186px] left-[150px] h-[640px]" />
            {/* 휴대폰 다음에 그려 휴대폰 앞쪽에 겹쳐 보입니다. 장식이라 대체 문구를 비우고 클릭을 막지 않습니다. */}
            {BABIES.map(({ src, width, height, position }) => (
                <Image key={src} src={src} alt="" width={width} height={height} className={`pointer-events-none absolute ${position}`} />
            ))}

            {/* 소개 문구 묶음(제목·설명·설치 버튼). left 값을 키우면 오른쪽으로 이동합니다. */}
            <div className="absolute top-[330px] left-[750px]">
                {/* 커뮤니티 영역과 같은 글씨. 홍보 영역은 0.8배로 축소되므로 화면에서 제목 56px, 설명 22px 로 보이도록 1.25배 값을 씁니다. */}
                <p className="text-[70px] leading-[92.5px] font-bold tracking-[-0.03em] whitespace-nowrap text-ink">
                    편안한 임신 육아도<br />
                    <span className="text-primary">NESTEP</span>과 함께
                </p>
                <p className="mt-3 text-[27.5px] leading-[41px] text-mute">당신을 위한 임신&amp;출산&amp;육아 어플</p>
                {/* 앱 설치 버튼: 홍보 영역이 0.8배로 축소되므로, 글씨 20px 이 화면에서는 "캘린더 보기"와 같은 16px 로 보입니다. */}
                <button
                    type="button"
                    onClick={scrollToAppDownload}
                    className="mt-9 flex h-14 w-60 cursor-pointer items-center justify-center rounded-pill bg-primary text-[20px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    앱 설치하기
                </button>
            </div>
        </div>
    );
}
