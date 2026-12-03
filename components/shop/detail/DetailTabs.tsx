"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types/shop/shop.type";
import DescriptionSection from "./DescriptionSection";
import ReviewSection from "./ReviewSection";
import InquirySection from "./InquirySection";
import ShippingGuide from "./ShippingGuide";
import ExchangeGuide from "./ExchangeGuide";
import { cn } from "@/lib/utils";

export default function DetailTabs({ product }: { product: Product }) {
    const TABS = [
        { id: "desc", label: "상품 상세" },
        { id: "review", label: `리뷰 ${product.reviewCount}` },
        { id: "inquiry", label: `상품 문의 ${product.inquiryCount}` },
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
                if (section && section.getBoundingClientRect().top <= 140) current = id;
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
            <div role="tablist" className="sticky top-0 z-20 grid grid-cols-5 gap-2 bg-white/95 py-3 backdrop-blur">
                {TABS.map((t) => (
                    <button key={t.id} role="tab" type="button" aria-selected={active === t.id} onClick={() => go(t.id)}
                        className={cn("rounded-full border py-2.5 text-xs font-semibold transition",
                            active === t.id ? "border-bs-mint bg-bs-mint text-white" : "border-black/10 text-bs-sub hover:bg-bs-cream")}>
                        {t.label}
                    </button>
                ))}
            </div>
            <div className="space-y-24 pt-10">
                <section id="sec-desc" className="scroll-mt-20"><DescriptionSection product={product} /></section>
                <section id="sec-review" className="scroll-mt-20"><ReviewSection product={product} /></section>
                <section id="sec-inquiry" className="scroll-mt-20"><InquirySection product={product} /></section>
                <section id="sec-shipping" className="scroll-mt-20"><ShippingGuide /></section>
                <section id="sec-exchange" className="scroll-mt-20"><ExchangeGuide /></section>
            </div>
        </div>
    );
}
