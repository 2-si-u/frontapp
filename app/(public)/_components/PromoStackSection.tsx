"use client";

import type { CSSProperties } from "react";
import MobilePromoSlide from "./MobilePromoSlide";
import RecordPromoSlide from "./RecordPromoSlide";

// 원래 배너(높이 1017)의 슬라이드 내용은 y 186 ~ 826 에 놓여 있습니다.
// 가로 폭은 그대로 두고, 내용만 같은 비율로 줄여 한 화면을 720px 높이 안에 넣습니다.
// 720px 은 아래 커뮤니티 띠(850px)와 이질감이 적으면서 홍보 화면이 비어 보이지 않는 높이입니다.
const PANEL_HEIGHT = 720;
const STAGE_HEIGHT = 1017;
const CONTENT_TOP = 186;
const STAGE_SCALE = 0.8;
const CONTENT_MARGIN_TOP = 104; // 띠 위에서 휴대폰까지의 여백. 위아래 여백이 같도록 (720 - 512) / 2
const stageStyle: CSSProperties = {
    height: STAGE_HEIGHT,
    transform: `translateY(${CONTENT_MARGIN_TOP - CONTENT_TOP * STAGE_SCALE}px) scale(${STAGE_SCALE})`,
};

const PANELS = [
    { id: "promo-mobile", label: "모바일 홍보", background: "bg-[#D3F6F0]", Content: MobilePromoSlide },
    { id: "promo-record", label: "기록 홍보", background: "bg-white", Content: RecordPromoSlide },
];

// 일정과 커뮤니티 사이의 홍보 화면. 모바일 홍보 아래에 기록 홍보를 이어 붙여, 스크롤하며 차례로 봅니다.
export default function PromoStackSection() {
    return (
        <div aria-label="앱 소개">
            {PANELS.map(({ id, label, background, Content }) => (
                <section key={id} aria-label={label} className={`relative overflow-hidden ${background}`} style={{ height: PANEL_HEIGHT }}>
                    <div className="mx-auto w-330 origin-top" style={stageStyle}>
                        <Content />
                    </div>
                </section>
            ))}
        </div>
    );
}
