"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types/shop/shop.type";
import DescriptionSection from "./DescriptionSection";
import ExpandableDetail from "./ExpandableDetail";
import ReviewSection from "./ReviewSection";
import InquirySection from "./InquirySection";
import ShippingGuide from "./ShippingGuide";
import ExchangeGuide from "./ExchangeGuide";
import useBoardStore from "@/stores/shop/useBoardStore";
import { cn } from "@/lib/utils";

// 섹션 경계: 상단 구분선 + 넉넉한 여백
const SECTION = "scroll-mt-40 border-t border-black/10 py-24";

export default function DetailTabs({ product }: { product: Product }) {
    const myReviews = useBoardStore((s) => s.reviews.filter((r) => r.productId === product.id).length);
    const myInquiries = useBoardStore((s) => s.inquiries.filter((q) => q.productId === product.id).length);
    const TABS = [
        { id: "desc", label: "상품 상세" },
        { id: "review", label: `리뷰 ${product.reviewCount + myReviews}` },
        { id: "inquiry", label: `상품 문의 ${product.inquiryCount + myInquiries}` },
        { id: "shipping", label: "배송안내" },
        { id: "exchange", label: "교환/반품 안내" },
    ];
    const [active, setActive] = useState("desc");

    // 스크롤 위치에 따라 활성 탭 갱신
    useEffect(() => {
        const ids = ["desc", "review", "inquiry", "shipping", "exchange"];
        const onScroll = () => {
            let current = "desc";
            for (const id of ids) {
                const section = document.getElementById(`sec-${id}`);
                if (section && section.getBoundingClientRect().top <= 165) current = id;
            }
            setActive(current);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        // 주소의 #sec-* 로 바로 들어온 경우에도 활성 탭을 맞춘다
        const first = window.setTimeout(onScroll, 300);
        return () => { window.clearTimeout(first); window.removeEventListener("scroll", onScroll); };
    }, []);

    const go = (id: string) => {
        setActive(id);
        // 부드러운 스크롤은 도중에 지연 로딩 이미지가 높이를 바꾸면 목표에 못 미쳐 바로 이동한다
        document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: "instant", block: "start" });
    };

    return (
        <div>
            <div role="tablist" className="sticky top-20 z-20 grid grid-cols-5 gap-4 px-1 py-3">
                {TABS.map((t) => (
                    <button key={t.id} role="tab" type="button" aria-selected={active === t.id} onClick={() => go(t.id)}
                        className={cn("h-11 rounded-full border px-1 text-[20px] font-bold shadow-[0_5px_14px_rgba(0,0,0,0.09)] transition",
                            active === t.id ? "border-bs-mint bg-bs-mint text-white" : "border-[#E8EEEC] bg-white text-bs-sub hover:text-bs-mint")}>
                        {t.label}
                    </button>
                ))}
            </div>
            <div>
                <section id="sec-desc" className="scroll-mt-40 pt-12 pb-24"><ExpandableDetail><DescriptionSection product={product} /></ExpandableDetail></section>
                <section id="sec-review" className={SECTION}><ReviewSection key={myReviews} product={product} /></section>
                <section id="sec-inquiry" className={SECTION}><InquirySection key={myInquiries} product={product} /></section>
                <section id="sec-shipping" className={SECTION}><ShippingGuide /></section>
                <section id="sec-exchange" className={cn(SECTION, "pb-0")}><ExchangeGuide /></section>
            </div>
        </div>
    );
}
