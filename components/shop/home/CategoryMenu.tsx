"use client";

import { CATEGORIES } from "@/api/shop/shop.data";
import { CategoryKey } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { cn } from "@/lib/utils";


export default function CategoryMenu() {
    const setQuery = useBabyshopStore((s) => s.setQuery);
    const setCategory = useBabyshopStore((s) => s.setCategory);
    const select = (key: CategoryKey) => {
        setQuery("");
        setCategory(key);
        document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <nav aria-label="카테고리" className="grid grid-cols-4 gap-y-6 md:flex md:justify-between md:px-1">
            {CATEGORIES.map((c, i) => (
                <button key={c.key} type="button" onClick={() => select(c.key)} className="group flex flex-col items-center gap-3">
                    {/* menu.png 스프라이트를 8개로 분리한 아이콘 */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={`/assets/images/shop/icon/menu-${i + 1}.png`}
                        alt=""
                        className="size-19.25 transition group-hover:-translate-y-1"
                    />
                    <span className={cn("text-xs font-medium", i === 0 ? "font-bold text-bs-mint" : "text-bs-sub group-hover:text-bs-ink")}>{c.label}</span>
                </button>
            ))}
        </nav>
    );
}
