"use client";

import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { discountRate, formatPrice } from "@/api/shop/shop.data";
import { Product } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import { cn } from "@/lib/utils";

// 장바구니 하단 "함께 담으면 좋은 상품" 카드
export default function RecommendCard({ product: p, badge }: { product: Product; badge?: string }) {
    const wished = useBabyshopStore((s) => s.wishlist.includes(p.id));
    const { toggleWish, addToCart } = useBabyshopStore.getState();

    return (
        <article className="group relative w-[263px] shrink-0 overflow-hidden rounded-2xl border border-black/8">
            <Link href={`/shop/${p.id}`} className="block">
                <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="lg" className="h-[212px] w-full rounded-2xl" />
                <div className="pl-9 pr-2 pt-6">
                    <p className="text-[20px] font-bold text-bs-mint">{p.label ?? p.brand}</p>
                    <p className="mt-1.5 truncate text-[20px] font-bold text-[#2A3B37]">{p.name}</p>
                    <p className="mt-2 flex items-baseline gap-3"><b className="text-[21px] text-bs-mint">{discountRate(p)}%</b><b className="text-[20px]">{formatPrice(p.price)}</b></p>
                    <p className="mt-2 text-[20px] text-bs-sub">{formatPrice(p.originalPrice)}</p>
                    <p className="mt-2 flex items-center gap-2 text-[20px] text-bs-sub">
                        <Star className="size-3.5 fill-bs-yellow text-yellow-400" aria-hidden="true" />
                        <b className="text-bs-ink">{p.rating.toFixed(1)}</b>
                        <span className="ml-2 text-[20px]">({p.reviewCount})</span>
                    </p>
                </div>
            </Link>
            {badge && (
                <span className={cn("pointer-events-none absolute left-0 top-0 rounded-br-[20px] rounded-tl-2xl px-4 py-2.5 text-[18px] font-bold leading-none", badge === "TOP 1" ? "bg-bs-mint text-white" : "bg-white text-bs-mint")}>{badge}</span>
            )}
            <button type="button" aria-label={wished ? "찜 해제" : "찜하기"} aria-pressed={wished} onClick={() => toggleWish(p.id)}
                className={cn("absolute right-3 top-3.5 flex size-6 items-center justify-center rounded-full bg-white transition focus-visible:opacity-100 group-hover:opacity-100", badge === "TOP 1" || wished ? "opacity-100" : "opacity-0")}>
                <Heart className={cn("size-3.5", wished ? "fill-rose-500 text-rose-500" : "text-bs-sub")} />
            </button>
            <button type="button" onClick={() => addToCart({ productId: p.id, option: p.options[0].name, quantity: 1 })}
                className="mx-1.5 mb-4 mt-3 h-8.5 w-[calc(100%-12px)] rounded-full border border-black/10 text-[20px] font-bold transition hover:border-bs-mint hover:text-bs-mint">+ 장바구니 담기</button>
        </article>
    );
}
