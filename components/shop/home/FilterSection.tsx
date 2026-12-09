"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/api/shop/shop.data";
import { CategoryKey } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductCard from "../ProductCard";
import SectionHeader from "../SectionHeader";
import MoreButton from "./MoreButton";
import { cn } from "@/lib/utils";

const SORTS = [
    { key: "recommend", label: "추천순" },
    { key: "low", label: "낮은 가격순" },
    { key: "high", label: "높은 가격순" },
    { key: "review", label: "리뷰 많은순" },
] as const;

type SortKey = (typeof SORTS)[number]["key"];
const PAGE = 4;
// 추천순에서 먼저 보여줄 상품
const FEATURED = [12, 13, 14, 15];

export default function FilterSection() {
    const query = useBabyshopStore((s) => s.query);
    const category = useBabyshopStore((s) => s.category);
    const setCategory = useBabyshopStore((s) => s.setCategory);
    const [sort, setSort] = useState<SortKey>("recommend");
    const [open, setOpen] = useState(false);
    // 더보기로 펼친 개수. 카테고리가 바뀌면 처음 개수부터 다시 보여준다.
    const [more, setMore] = useState<{ category: CategoryKey; count: number }>({ category, count: PAGE });
    const count = more.category === category ? more.count : PAGE;

    const list = useMemo(() => {
        const q = query.trim();
        const filtered = PRODUCTS.filter((p) => (category === "all" || p.category === category) && (!q || p.name.includes(q)));
        const sorted = [...filtered];
        if (sort === "recommend") sorted.sort((a, b) => Number(FEATURED.includes(b.id)) - Number(FEATURED.includes(a.id)));
        if (sort === "low") sorted.sort((a, b) => a.price - b.price);
        if (sort === "high") sorted.sort((a, b) => b.price - a.price);
        if (sort === "review") sorted.sort((a, b) => b.reviewCount - a.reviewCount);
        return sorted;
    }, [category, sort, query]);

    return (
        <section id="products" className="scroll-mt-6">
            <SectionHeader large title="취향대로 골라보세요" desc="엄마의 편안함부터 아기의 첫 일상까지" />
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <div role="tablist" className="flex flex-wrap gap-2">
                    {CATEGORIES.filter((c) => ["all", "mom", "clothes", "feeding", "sleep", "gift"].includes(c.key)).map((c) => (
                        <button
                            key={c.key}
                            role="tab"
                            aria-selected={category === c.key}
                            type="button"
                            onClick={() => { setCategory(c.key); setMore({ category: c.key, count: PAGE }); }}
                            className={cn(
                                "rounded-full border px-5 py-2 text-[20px] font-semibold transition",
                                category === c.key ? "border-bs-mint bg-bs-mint text-white" : "border-bs-mint/40 bg-white text-bs-mint hover:bg-bs-mint-soft"
                            )}
                        >
                            {c.label}
                        </button>
                    ))}
                </div>
                <div className="relative">
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open}
                        className="flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-[20px] text-bs-sub">
                        {SORTS.find((s) => s.key === sort)?.label} <ChevronDown className="size-3.5" />
                    </button>
                    {open && (
                        <ul role="listbox" className="absolute right-0 z-10 mt-2 w-36 overflow-hidden rounded-2xl border border-black/5 bg-white py-1 shadow-lg">
                            {SORTS.map((s) => (
                                <li key={s.key}>
                                    <button type="button" role="option" aria-selected={sort === s.key}
                                        onClick={() => { setSort(s.key); setOpen(false); }}
                                        className={cn("w-full px-4 py-2 text-left text-[20px] hover:bg-bs-mint-soft", sort === s.key && "font-bold text-bs-mint")}>
                                        {s.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
            <p className="mb-4 text-[20px] text-bs-sub">전체 <b className="text-bs-mint">{list.length}</b>개의 상품</p>
            {list.length === 0 ? (
                <p className="rounded-3xl bg-bs-cream py-20 text-center text-[20px] text-bs-sub">조건에 맞는 상품이 없어요.</p>
            ) : (
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
                    {list.slice(0, count).map((p) => <ProductCard key={p.id} product={p} square />)}
                </div>
            )}
            {count < list.length && <MoreButton onClick={() => setMore({ category, count: count + PAGE })} />}
        </section>
    );
}
