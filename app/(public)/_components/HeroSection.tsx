"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import MobilePromoSlide from "./MobilePromoSlide";
import RecordPromoSlide from "./RecordPromoSlide";

const SLIDE_COUNT = 3; // 슬라이드 수. 페이지 표시는 막대 1개 + 점 2개입니다.
const SWIPE_THRESHOLD = 80; // 이 거리(px) 이상 끌면 다음·이전 화면으로 넘깁니다.
const AUTOPLAY_MS = 5000; // 자동 전환 간격
const SLIDE_MS = 500; // 넘어가는 시간 (아래 duration-500 과 같아야 합니다)

// 무한 반복용 배열: 양 끝에 복제 장을 하나씩 둡니다. [마지막 복제, 1 ~ 마지막 장, 첫 장 복제]
const TRACK = Array.from({ length: SLIDE_COUNT + 2 }, (_, position) => position);

const headingClass = "absolute top-[418px] left-0 z-10 text-[56px] leading-[75px] font-bold tracking-[-0.065em] whitespace-nowrap text-ink";

interface IntroSlideProps {
    isFirst: boolean;
}

interface HeroSlideProps extends IntroSlideProps {
    slide: number; // 0: 서비스 소개, 1: 모바일 홍보, 2: 기록 홍보
    isActive: boolean;
}

// 장마다의 배경색. 홍보 화면(2·3번)은 흰색이며, 휴대폰 그림자는 PhoneFrame 에서 함께 적용합니다.
const SLIDE_BACKGROUNDS = ["", "bg-white", "bg-white"];

// 첫 번째 슬라이드: 서비스 소개
function IntroSlide({ isFirst }: IntroSlideProps) {
    // 문서의 대표 제목(h1)은 첫 장에만 둡니다.
    const Heading = isFirst ? "h1" : "p";

    return (
        <div className="relative mx-auto h-full w-330">
            <p className="absolute top-[339px] left-0 flex h-[45px] w-65 items-center justify-center rounded-pill bg-primary text-title font-bold text-white">
                <span aria-hidden="true" className="mr-2 size-1 rounded-full bg-white" />
                PARENTS &amp; BABY CARE
            </p>
            <Heading id={isFirst ? "hero-heading" : undefined} className={headingClass}>
                엄마, 아빠와 아기의 건강한 여정,<br />
                매일의 기록으로 <span className="text-primary">더 안심하게</span>
            </Heading>
            <p className="absolute top-[602px] left-0 w-[600px] text-[20px] leading-[33px] tracking-[-0.02em] break-keep text-mute">
                NESTEP은 산모, 보호자, 의료진이 임신 기록, 초음파 앨범, 병원 기록,<br />
                증상, 일정까지 하나로 연결해 더 안전하고 든든한 임신 관리를 도와드립니다.
            </p>
            {/* 일러스트 안의 말풍선은 장식 이미지이며 실제 회원 활동이 아닙니다. */}
            {/* 원본 이미지를 재압축 없이(unoptimized) 원래 크기로 보여 줍니다. 이미지 아래쪽에 그려진 점은 잘라내고 실제 버튼으로 대신합니다. */}
            <div className="absolute top-[186px] left-[585px] h-[640px] w-[697px] overflow-hidden">
                <Image src="/assets/images/main/hero-family.png" alt="" width={697} height={668} preload={isFirst} unoptimized draggable={false} />
            </div>
        </div>
    );
}

// 슬라이드 한 장: 순서에 맞는 화면을 고르고, 보이지 않는 장은 조작할 수 없게 합니다.
function HeroSlide({ slide, isFirst, isActive }: HeroSlideProps) {
    return (
        <div className={`relative h-full w-full shrink-0 ${SLIDE_BACKGROUNDS[slide]}`} inert={!isActive}>
            {slide === 0 && <IntroSlide isFirst={isFirst} />}
            {slide === 1 && <MobilePromoSlide />}
            {slide === 2 && <RecordPromoSlide />}
        </div>
    );
}

// 첫 화면: 서비스 소개 문구와 가족 일러스트. 5초마다 자동으로 넘어가며, 좌우로 끌거나 아래 점을 눌러도 넘길 수 있습니다.
export default function HeroSection() {
    const [position, setPosition] = useState(1); // TRACK 안의 위치. 1 ~ SLIDE_COUNT 가 실제 장입니다.
    const [isAnimated, setIsAnimated] = useState(false);
    const [dragX, setDragX] = useState<number | null>(null); // null 이면 끌고 있지 않음
    const startXRef = useRef(0);

    const isDragging = dragX !== null;
    const isOnClone = position === 0 || position === SLIDE_COUNT + 1;
    const index = (position - 1 + SLIDE_COUNT) % SLIDE_COUNT; // 인디케이터가 가리키는 장

    const moveTo = (next: number) => {
        setIsAnimated(true);
        setPosition(next);
    };

    // 복제 장까지 넘어간 뒤에는 같은 모습의 실제 장으로 애니메이션 없이 옮겨, 끝없이 이어지게 합니다.
    useEffect(() => {
        if (!isOnClone) return;
        const timer = window.setTimeout(() => {
            setIsAnimated(false);
            setPosition(position === 0 ? SLIDE_COUNT : 1);
        }, SLIDE_MS);
        return () => window.clearTimeout(timer);
    }, [isOnClone, position]);

    // 자동 전환. 장이 바뀔 때마다 5초를 다시 세고, 끌고 있는 동안에는 멈춥니다.
    useEffect(() => {
        if (isDragging || isOnClone) return;
        const timer = window.setTimeout(() => {
            setIsAnimated(true);
            setPosition(position + 1);
        }, AUTOPLAY_MS);
        return () => window.clearTimeout(timer);
    }, [isDragging, isOnClone, position]);

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 || isOnClone) return;
        // 슬라이드 안의 버튼을 누를 때는 끌기를 시작하지 않아야 클릭이 전달됩니다.
        if ((event.target as HTMLElement).closest("button")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        startXRef.current = event.clientX;
        setDragX(0);
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!isDragging) return;
        setDragX(event.clientX - startXRef.current);
    };

    const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
        if (!isDragging) return;
        const distance = event.clientX - startXRef.current;
        const step = Math.abs(distance) < SWIPE_THRESHOLD ? 0 : distance < 0 ? 1 : -1;
        moveTo(position + step);
        setDragX(null);
    };

    const handlePointerCancel = () => {
        setIsAnimated(true);
        setDragX(null);
    };

    return (
        <section className="relative h-[1017px] overflow-hidden" aria-label="서비스 소개" aria-roledescription="carousel">
            <div
                className="h-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}>
                <div
                    className={`flex h-full ${isAnimated && !isDragging ? "transition-transform duration-500 ease-out motion-reduce:transition-none" : ""}`}
                    style={{ transform: `translateX(calc(${-position * 100}% + ${dragX ?? 0}px))` }}>
                    {TRACK.map((slot) => (
                        <HeroSlide key={slot} slide={(slot - 1 + SLIDE_COUNT) % SLIDE_COUNT} isFirst={slot === 1} isActive={slot === position} />
                    ))}
                </div>
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-[838px]">
                <div className="mx-auto w-330 pl-[617px]">
                    <div className="pointer-events-auto flex w-fit items-center">
                        {Array.from({ length: SLIDE_COUNT }, (_, slide) => (
                            <button
                                key={slide}
                                type="button"
                                aria-label={`${slide + 1}번째 화면 보기`}
                                aria-current={slide === index}
                                onClick={() => moveTo(slide + 1)}
                                className="flex h-6 items-center rounded-pill px-0.5 focus-visible:outline-2 focus-visible:outline-primary">
                                <span className={`block h-[9px] rounded-pill transition-all motion-reduce:transition-none ${slide === index ? "w-[37px] bg-track" : "w-[9px] bg-mute-light"}`} />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
