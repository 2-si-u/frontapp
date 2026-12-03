"use client";

import Hero from "./Hero";
import CategoryMenu from "./CategoryMenu";
import WeekBanner from "./WeekBanner";
import ProductSection from "./ProductSection";
import EventCards from "./EventCards";
import FilterSection from "./FilterSection";
import BabyshopFooterBanner from "../BabyshopFooterBanner";
import { getProduct } from "@/api/shop/shop.data";

export default function BabyshopHome() {
    const pick = (ids: number[]) => ids.map((id) => getProduct(id)!);
    const top10 = pick([1, 3, 6, 7, 8, 5, 9, 4, 2, 10]);
    const best = pick([1, 2, 10, 11]);

    return (
        <main>
            <Hero />
            <div className="pb-22.5">
                <CategoryMenu />
                <div className="mt-28.75">
                    <WeekBanner />
                </div>
                <div className="mt-22.5">
                    <ProductSection
                        eyebrow="MOM'S FAVORITES"
                        title="산모 인기·추천 상품 Best"
                        desc="엄마의 편안한 하루를 위한 아이템을 모았어요."
                        products={top10}
                        expandable
                    />
                </div>
                <div className="mt-25">
                    <ProductSection
                        title="처음 만나는, 우리 아기 베스트"
                        desc="작은 일상에 포근함을 더하는 인기 아이템"
                        products={best}
                    />
                </div>
                <div className="mt-37">
                    <EventCards />
                </div>
                <div className="mt-43.5">
                    <FilterSection />
                </div>
                <div className="mx-auto mt-22 max-w-280.5 [&>div]:py-10">
                    <BabyshopFooterBanner />
                </div>
            </div>
        </main>
    );
}
