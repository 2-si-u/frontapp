"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { CATEGORIES, discountRate, formatPrice, PRODUCTS } from "@/api/shop/shop.data";
import { Product } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import { MobileBar, MobileMain } from "./MobileShell";
import { cn } from "@/lib/utils";

const SORTS = [
    { key: "recent", label: "최근 담은 순" },
    { key: "low", label: "낮은 가격순" },
    { key: "high", label: "높은 가격순" },
] as const;
const PAGE = 6;

// 좋아요 (시안 없음: 모바일 홈·장바구니 카드와 같은 모양으로 만든 화면)
export default function MobileLike() {
    const wishlist = useBabyshopStore((s) => s.wishlist);
    const toggleWish = useBabyshopStore((s) => s.toggleWish);
    const addToCart = useBabyshopStore((s) => s.addToCart);
    const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("recent");
    const [count, setCount] = useState(PAGE);

    // 최근 담은 순: wishlist 배열은 담은 순서이므로 역순
    const list = [...wishlist].reverse().map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => !!p);
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);

    return (
        <MobileMain>
            <MobileBar title="좋아요" />
            <div className="px-5 pt-6">
                <h2 className="text-[26px] font-bold">좋아요 상품 <span className="ml-1 text-bs-mint">{list.length}</span></h2>
                <p className="mt-2 text-[12px] text-[#82958E]">마음에 담아둔 준비를 다시 만나보세요.</p>
                <div role="group" aria-label="정렬" className="mt-5 flex gap-2">
                    {SORTS.map((s) => (
                        <button key={s.key} type="button" aria-pressed={sort === s.key} onClick={() => setSort(s.key)}
                            className={cn("h-9 rounded-full border px-4 text-[12px] font-bold", sort === s.key ? "border-bs-mint bg-bs-mint text-white" : "border-[#D5E8E3] text-[#4B5F59]")}>{s.label}</button>
                    ))}
                </div>
            </div>

            {list.length === 0 ? (
                <div className="px-5 py-24 text-center">
                    <Heart className="mx-auto size-10 text-bs-mint/60" strokeWidth={1.5} />
                    <p className="mt-5 text-[16px] font-bold">아직 좋아요한 상품이 없어요</p>
                    <p className="mt-2 text-[12px] text-[#82958E]">마음에 드는 상품의 하트를 눌러 담아 보세요.</p>
                    <Link href="/shop" className="mt-8 inline-block rounded-full bg-bs-mint px-10 py-3.5 text-[13px] font-bold text-white">베이비샵 둘러보기</Link>
                </div>
            ) : (
                <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 px-5">
                    {list.slice(0, count).map((p) => (
                        <article key={p.id}>
                            <div className="relative">
                                <Link href={`/shop/${p.id}`} className="block overflow-hidden rounded-[20px] bg-[#F8F6F1]"><ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="lg" className="aspect-square w-full" /></Link>
                                <button type="button" aria-label="좋아요 해제" onClick={() => toggleWish(p.id)} className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-white shadow-sm"><Heart className="size-4 fill-[#FF6B6B] text-[#FF6B6B]" /></button>
                            </div>
                            <p className="mt-3 text-[10px] text-[#82958E]">{CATEGORIES.find((c) => c.key === p.category)?.label}</p>
                            <Link href={`/shop/${p.id}`} className="mt-1 line-clamp-1 block text-[14px] font-bold">{p.name}</Link>
                            <p className="mt-2 flex items-baseline gap-1.5"><b className="text-[13px] text-bs-mint">{discountRate(p)}%</b><b className="text-[16px]">{formatPrice(p.price)}</b></p>
                            <button type="button" onClick={() => addToCart({ productId: p.id, option: p.options[0].name, quantity: 1 })} className="mt-3 h-9 w-full rounded-lg border border-[#E1E6E4] text-[11px] font-bold">+ 장바구니 담기</button>
                        </article>
                    ))}
                </div>
            )}
            {count < list.length && <div className="mt-8 px-5"><button type="button" onClick={() => setCount((c) => c + PAGE)} className="flex h-12 w-full items-center justify-center rounded-full border border-[#BFE9DF] text-[14px] font-bold">더보기</button></div>}
        </MobileMain>
    );
}
