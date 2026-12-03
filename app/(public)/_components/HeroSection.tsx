import Image from "next/image";
import Link from "next/link";

interface HeroSectionProps {
    startHref: string;
}

// 첫 화면: 서비스 소개 문구, 가족 일러스트, "지금 시작해요!" 바로가기
export default function HeroSection({ startHref }: HeroSectionProps) {
    return (
        <section className="relative h-[1017px] overflow-hidden" aria-labelledby="hero-heading">
            <div className="relative mx-auto h-full w-330">
                <p className="absolute top-[339px] left-0 flex h-[45px] w-65 items-center justify-center rounded-pill bg-primary text-title font-bold text-white">
                    <span aria-hidden="true" className="mr-2 size-1 rounded-full bg-white" />
                    PARENTS &amp; BABY CARE
                </p>
                <h1 id="hero-heading" className="absolute top-[418px] left-0 z-10 font-nanum-square-round text-[53px] leading-[75px] font-bold tracking-[-0.065em] whitespace-nowrap text-ink">
                    엄마, 아빠와 아기의 건강한 여정,<br />
                    매일의 기록으로 <span className="text-primary">더 안심하게</span>
                </h1>
                <p className="absolute top-[602px] left-0 w-[600px] text-[20px] leading-[33px] tracking-[-0.02em] break-keep text-mute">
                    NESTEP은 산모, 보호자, 의료진이 임신 기록, 초음파 앨범, 병원 기록,<br />
                    증상, 일정까지 하나로 연결해 더 안전하고 든든한 임신 관리를 도와드립니다.
                </p>
                {/* 일러스트 안의 말풍선은 장식 이미지이며 실제 회원 활동이 아닙니다. */}
                {/* 원본 이미지를 재압축 없이(unoptimized) 원래 크기로 보여 줍니다. 아래쪽 페이지 표시 점도 이미지에 포함되어 있습니다. */}
                <Image src="/assets/images/main/hero-family.png" alt="" width={697} height={668} preload unoptimized className="absolute top-[186px] left-[585px]" />
            </div>
            <Link
                href={startHref}
                className="group absolute top-[745px] right-[max(8px,calc(50%-853px))] z-10 flex w-[150px] flex-col items-end rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <Image src="/assets/images/main/floating-baby.png" alt="" width={150} height={111} unoptimized className="transition-transform group-hover:-translate-y-1 motion-reduce:transition-none" />
                <span className="relative -mt-0.5 flex h-[39px] w-31 items-center justify-center rounded-pill bg-sub-2 text-[15px] font-bold text-white">지금 시작해요!</span>
            </Link>
        </section>
    );
}
