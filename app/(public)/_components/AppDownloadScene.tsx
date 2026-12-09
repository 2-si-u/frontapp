import Image from "next/image";
import "./app-download-scene.css";

// 배지를 누르면 각 스토어로 이동합니다. 앱이 출시되면 href 를 NESTEP 앱 상세 주소로 바꿉니다.
const BADGES = [
    { image: "badge-app-store", width: 209, label: "App Store에서 다운로드 하기", href: "https://apps.apple.com/kr/iphone/today" },
    { image: "badge-google-play", width: 216, label: "Google Play에서 다운로드하기", href: "https://play.google.com/store/apps" },
];

// 물결이 퍼지는 듯한 원 2겹. 가장자리가 번져 경계선이 보이지 않습니다. (중심 x 677, y 776 / 지름)
const RIPPLES = [
    { size: 1240, className: "appdl-ripple-outer" },
    { size: 920, className: "appdl-ripple-middle" },
];

// 마지막 앱 안내 영역. (AppDownloadSection 의 복사본: 배경 원만 물결처럼 바꿨습니다)
export default function AppDownloadScene() {
    return (
        <section className="relative h-[931px] overflow-hidden bg-linear-to-b from-surface to-sub-2" aria-labelledby="app-heading">
            <div className="relative mx-auto h-full w-330">
                {RIPPLES.map(({ size, className }) => (
                    <span key={className} aria-hidden="true" className={`appdl-ripple ${className}`} style={{ width: size, height: size, left: 677 - size / 2, top: 776 - size / 2 }} />
                ))}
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
                <Image src="/assets/images/main/app-baby-hd.png" alt="" width={578} height={444} unoptimized className="absolute bottom-0 left-[322px]" />
            </div>
        </section>
    );
}
