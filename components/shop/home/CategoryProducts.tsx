"use client";

import { getProduct, PRODUCTS, CATEGORIES } from "@/api/shop/shop.data";
import { CategoryKey, Product } from "@/types/shop/shop.type";
import SectionHeader from "../SectionHeader";
import ProductSection from "./ProductSection";

export type MenuCategory = Exclude<CategoryKey, "all">;

const EYEBROWS: Record<MenuCategory, string> = {
    mom: "MOM'S FAVORITES",
    clothes: "DAILY WEAR",
    feeding: "FEEDING TIME",
    sleep: "SWEET DREAMS",
    bath: "BATH & CARE",
    play: "LET'S PLAY",
    gift: "A GIFT FULL OF LOVE",
};

// 엄마 케어는 시안(shop-menu.png)처럼 산모용 상품을 분류에 상관없이 정해진 순서로 모아 보여준다.
const CURATED: Partial<Record<MenuCategory, number[]>> = {
    mom: [1, 3, 6, 7, 8, 5, 9, 4, 2],
};

const getMenuProducts = (category: MenuCategory): Product[] =>
    CURATED[category]?.map((id) => getProduct(id)!) ?? PRODUCTS.filter((p) => p.category === category);

// 상단 메뉴 아이콘에서 고른 분류의 상품 목록
export default function CategoryProducts({ category }: { category: MenuCategory }) {
    const title = CATEGORIES.find((c) => c.key === category)!.label;
    const products = getMenuProducts(category);

    return (
        <div aria-live="polite">
            {products.length > 0 ? (
                <ProductSection eyebrow={EYEBROWS[category]} title={title} products={products} expandable />
            ) : (
                <section>
                    <SectionHeader large eyebrow={EYEBROWS[category]} title={title} />
                    <p className="rounded-3xl bg-bs-cream py-20 text-center text-[20px] text-bs-sub">아직 준비 중인 상품이에요.</p>
                </section>
            )}
        </div>
    );
}
