"use client";

import { type MouseEvent, useRef, useState } from "react";
import PhoneFrame from "./PhoneFrame";

const SWAP_MS = 600; // 앞뒤가 교체되는 시간

// 휴대폰 폭(316px)을 1 로 볼 때, 1번(왼쪽)은 0(660px), 2번(오른쪽)은 0.7(881px)이 제자리입니다.
// 교체할 때는 서로 겹치지 않을 만큼만(610px, 931px) 벌어져, 그 순간에 앞뒤를 바꾼 뒤 제자리로 돌아옵니다.
const LEFT = { home: 660, away: 610 };
const RIGHT = { home: 881, away: 931 };
const SPLIT = 928 / 1320; // 두 휴대폰의 가운데. 마우스가 이보다 오른쪽이면 2번이 앞으로 나옵니다.

// 높이를 바꾸면 화면 속 내용이 늘거나 줄어 보이므로, 휴대폰 전체를 확대·축소합니다.
const FRONT_SHAPE = "scale: 1; z-index: 2;";
const BACK_SHAPE = "scale: 0.9375; z-index: 1;";

// from 모양에서 벌어졌다가 to 모양이 되어 제자리로 돌아오는 키프레임입니다.
const keyframes = (name: string, { home, away }: typeof LEFT, from: string, to: string) => {
    const [fromZ, toZ] = from === FRONT_SHAPE ? [2, 1] : [1, 2];
    return `@keyframes ${name} {
        0% { left: ${home}px; ${from} }
        50% { left: ${away}px; scale: 0.97; z-index: ${fromZ}; }
        51% { z-index: ${toZ}; }
        100% { left: ${home}px; ${to} }
    }`;
};

const SWAP_KEYFRAMES = [
    keyframes("record-left-back", LEFT, FRONT_SHAPE, BACK_SHAPE),
    keyframes("record-left-front", LEFT, BACK_SHAPE, FRONT_SHAPE),
    keyframes("record-right-back", RIGHT, FRONT_SHAPE, BACK_SHAPE),
    keyframes("record-right-front", RIGHT, BACK_SHAPE, FRONT_SHAPE),
].join("\n");

const FRONT = "scale-100 z-2";
const BACK = "scale-[0.9375] z-1";

// 세 번째 슬라이드: 기록 홍보. 왼쪽에 소개 문구, 오른쪽에 겹친 휴대폰 두 대를 둡니다.
// 위의 모바일 홍보와 좌우가 엇갈리게 배치합니다. 0.8배 축소 후 화면에서 문구는 위 휴대폰 왼쪽 선, 휴대폰은 위 문구 시작선에 맞습니다.
export default function RecordPromoSlide() {
    // 2번(오른쪽)이 앞인지 여부. null 은 처음 상태(1번이 앞)이며 애니메이션 없이 보입니다.
    const [isRightFront, setIsRightFront] = useState<boolean | null>(null);
    const wantRight = useRef(false); // 마우스가 가리키는 쪽
    const swappedAt = useRef(0);

    const swapTo = (right: boolean) => {
        if (right === (isRightFront ?? false)) return;
        swappedAt.current = Date.now();
        setIsRightFront(right);
    };

    const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
        const { left, width } = event.currentTarget.getBoundingClientRect();
        wantRight.current = (event.clientX - left) / width > SPLIT;
        // 교체 중에 다시 바뀌면 화면이 튀므로, 끝난 뒤에 반영합니다.
        if (Date.now() - swappedAt.current >= SWAP_MS) swapTo(wantRight.current);
    };

    const leftClass = isRightFront === null ? FRONT : isRightFront
        ? `${BACK} motion-safe:animate-[record-left-back_600ms_ease-in-out]`
        : `${FRONT} motion-safe:animate-[record-left-front_600ms_ease-in-out]`;
    const rightClass = isRightFront === null ? BACK : isRightFront
        ? `${FRONT} motion-safe:animate-[record-right-front_600ms_ease-in-out]`
        : `${BACK} motion-safe:animate-[record-right-back_600ms_ease-in-out]`;

    return (
        <div className="relative mx-auto h-full w-330" onMouseMove={handleMouseMove} onAnimationEnd={() => swapTo(wantRight.current)}>
            <style>{SWAP_KEYFRAMES}</style>
            <PhoneFrame
                src="/assets/images/main/promo-symptom-write.png"
                alt="NESTEP 증상 일지 작성 화면"
                captureHeight={2038}
                className={`absolute top-[186px] left-[660px] h-[640px] ${leftClass}`}
            />
            <PhoneFrame
                src="/assets/images/main/promo-symptom-detail.png"
                alt="NESTEP 증상 기록 상세 화면"
                captureHeight={1778}
                className={`absolute top-[186px] left-[881px] h-[640px] ${rightClass}`}
            />

            <div className="absolute top-[290px] left-[40px]">
                {/* 커뮤니티 영역과 같은 글씨. 홍보 영역은 0.8배로 축소되므로 화면에서 제목 56px, 설명 22px 로 보이도록 1.25배 값을 씁니다. */}
                <p className="text-[70px] leading-[92.5px] font-bold tracking-[-0.03em] whitespace-nowrap text-ink">
                    아기와 엄마 건강을<br />
                    기록하고 관리
                </p>
                <p className="mt-8 text-[27.5px] leading-[41px] text-mute">
                    오늘 컨디션을 남기고 싶다면?<br />
                    증상 일지에서 컨디션, 증상, 강도, 메모를<br />
                    기록해 보세요.<br />
                    지난 기록을 다시 확인하고,<br />
                    다음 진료 때 의료진에게 보여 줄 수 있어요!
                </p>
            </div>
        </div>
    );
}
