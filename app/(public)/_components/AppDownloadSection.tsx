import Image from "next/image";

// 앱 스토어 주소가 아직 없어 배지는 링크 없이 보여 줍니다. 출시 후 href 를 연결합니다.
const BADGES = [
    { image: "badge-app-store", width: 207, label: "App Store에서 다운로드 하기" },
    { image: "badge-google-play", width: 216, label: "Google Play에서 다운로드하기" },
];

// 마지막 앱 안내 영역
export default function AppDownloadSection() {
    return (
        <section className="relative h-[931px] overflow-hidden bg-linear-to-b from-surface to-sub-2" aria-labelledby="app-heading">
            <div className="relative mx-auto h-full w-330">
                <span aria-hidden="true" className="absolute top-[260px] left-[161px] size-[1032px] rounded-full bg-white/25" />
                <span aria-hidden="true" className="absolute top-[380px] left-[283px] size-[764px] rounded-full bg-white/25" />
                <h2 id="app-heading" className="absolute inset-x-0 top-[167px] text-center font-nanum-square-round text-[44px] leading-[54px] font-extrabold text-ink">
                    임신 &amp; 출산 모두<br />NESTEP과 함께해요!
                </h2>
                <ul className="absolute inset-x-0 top-[308px] flex justify-center gap-5">
                    {BADGES.map(({ image, width, label }) => (
                        <li key={image} title="앱 다운로드는 준비 중입니다." className="cursor-pointer">
                            <Image src={`/assets/images/main/${image}.png`} alt={`${label} (준비 중)`} width={width} height={64} />
                        </li>
                    ))}
                </ul>
                <Image src="/assets/images/main/app-baby.png" alt="" width={578} height={444} className="absolute bottom-0 left-[322px]" />
            </div>
        </section>
    );
}
