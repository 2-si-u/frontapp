import Image from "next/image";

// 배지를 누르면 각 스토어로 이동합니다. 앱이 출시되면 href 를 NESTEP 앱 상세 주소로 바꿉니다.
const BADGES = [
    { image: "badge-app-store", width: 209, label: "App Store에서 다운로드 하기", href: "https://apps.apple.com/kr/iphone/today" },
    { image: "badge-google-play", width: 216, label: "Google Play에서 다운로드하기", href: "https://play.google.com/store/apps" },
];

// 마지막 앱 안내 영역
export default function AppDownloadSection() {
    return (
        <section className="relative h-[931px] overflow-hidden bg-linear-to-b from-surface to-sub-2" aria-labelledby="app-heading">
            <div className="relative mx-auto h-full w-330">
                <span aria-hidden="true" className="absolute top-[260px] left-[161px] size-[1032px] rounded-full bg-white/25" />
                <span aria-hidden="true" className="absolute top-[380px] left-[283px] size-[764px] rounded-full bg-white/25" />
                <h2 id="app-heading" className="absolute inset-x-0 top-[143px] text-center text-[56px] leading-[66px] font-bold text-ink">
                    임신 &amp; 출산 모두<br />NESTEP과 함께해요!
                </h2>
                <ul className="absolute inset-x-0 top-[308px] flex justify-center gap-5">
                    {BADGES.map(({ image, width, label, href }) => (
                        <li key={image} className="cursor-pointer">
                            {/* 새 탭에서 열어 메인 페이지는 그대로 둡니다. */}
                            <a href={href} target="_blank" rel="noopener noreferrer" className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                                {/* 3배 크기 원본을 재압축 없이(unoptimized) 보여 줘 선명하게 합니다. */}
                                <Image src={`/assets/images/main/${image}.png`} alt={label} width={width} height={64} unoptimized />
                            </a>
                        </li>
                    ))}
                </ul>
                <Image src="/assets/images/main/app-baby.png" alt="" width={578} height={444} className="absolute bottom-0 left-[322px]" />
            </div>
        </section>
    );
}
