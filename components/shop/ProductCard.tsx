"use client";

import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { Product } from "@/types/shop/shop.type";
import { discountRate, formatPrice } from "@/api/shop/shop.data";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "./ProductThumb";
import { cn } from "@/lib/utils";

interface ProductCardProps {
    product: Product;
    badge?: string;
    square?: boolean;
}

export default function ProductCard({ product, badge, square }: ProductCardProps) {
    const wished = useBabyshopStore((s) => s.wishlist.includes(product.id));
    const toggleWish = useBabyshopStore((s) => s.toggleWish);

    return (
        <article className="group relative overflow-hidden rounded-3xl border border-black/5 bg-white transition hover:-translate-y-1 hover:shadow-lg">
            <Link href={`/shop/${product.id}`} className="block">
                <div className="relative overflow-hidden">
                    <ProductThumb
                        emoji={product.emoji}
                        src={product.images[0]}
                        alt={product.name}
                        tint={product.tint}
                        size="lg"
                        className={cn("w-full transition duration-300 group-hover:scale-105", square ? "aspect-square" : "aspect-[5/4]")}
                    />
                    {badge && (
                        <span className={`absolute left-0 top-0 rounded-br-[20px] rounded-tl-3xl px-4 py-2.5 text-[18px] font-bold leading-none ${badge === "TOP 1" ? "bg-bs-mint text-white" : "bg-white/90 text-bs-sub ring-1 ring-black/10"}`}>
                            {badge}
                        </span>
                    )}
                </div>
                <div className={cn("space-y-2.5 p-5 pt-6 pb-4", square && "pt-14")}>
                    <p className="text-[20px] font-bold tracking-widest text-bs-mint">{product.label ?? product.brand}</p>
                    <h3 className="truncate text-[20px] font-semibold text-bs-ink">{product.name}</h3>
                    <p className="flex items-baseline gap-2">
                        <span className="text-[20px] font-bold text-bs-mint">{discountRate(product)}%</span>
                        <span className="text-[20px] font-bold text-bs-ink">{formatPrice(product.price)}</span>
                    </p>
                    <p className="text-[20px] text-bs-sub line-through">{formatPrice(product.originalPrice)}</p>
                    <p className="flex items-center gap-1 text-[20px] text-bs-sub">
                        <Star className="size-3.5 fill-bs-yellow text-yellow-400" />
                        <span className="font-semibold text-bs-ink">{product.rating.toFixed(1)}</span>
                        <span>({product.reviewCount})</span>
                    </p>
                </div>
            </Link>
            <div className={cn("px-5 pb-6", square && "pb-8")}>
                <span className="inline-block rounded-md bg-bs-mint-soft px-5 py-2.5 text-[20px] font-semibold text-bs-mint">무료배송</span>
            </div>
            <button
                type="button"
                aria-label={wished ? "찜 해제" : "찜하기"}
                aria-pressed={wished}
                onClick={() => toggleWish(product.id)}
                className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/80 backdrop-blur transition hover:scale-110"
            >
                <Heart className={cn("size-4", wished ? "fill-rose-500 text-rose-500" : "text-bs-sub")} />
            </button>
        </article>
    );
}
