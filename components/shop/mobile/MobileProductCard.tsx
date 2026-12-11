"use client";

import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { CATEGORIES, discountRate, formatPrice } from "@/api/shop/shop.data";
import { Product } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import { cn } from "@/lib/utils";

interface Props {
    product: Product;
    // 이미지 왼쪽 위 순위 표시 (TOP 1, 04 ...)
    badge?: string;
    // 이미지를 정사각형으로 크게 보여 줄지(한 줄 카드) 여부
    wide?: boolean;
    // 평점·무료배송까지 보여 줄지
    detail?: boolean;
    // 분류 문구 대신 브랜드를 보여 줄지
    showBrand?: boolean;
}

// 모바일 상품 카드: 정사각 이미지 + 분류 + 이름 + 할인율/가격
export default function MobileProductCard({ product, badge, wide = false, detail = false, showBrand = false }: Props) {
    const wished = useBabyshopStore((s) => s.wishlist.includes(product.id));
    const toggleWish = useBabyshopStore((s) => s.toggleWish);
    const top = badge?.startsWith("TOP");
    const label = showBrand ? product.brand : (product.label ?? CATEGORIES.find((c) => c.key === product.category)?.label);

    return (
        <article className="relative min-w-0">
            <Link href={`/shop/${product.id}`} className="block">
                <div className="relative overflow-hidden rounded-[20px] bg-[#F8F6F1]">
                    <ProductThumb emoji={product.emoji} tint={product.tint} src={product.images[0]} alt={product.name} size="lg" className="aspect-square w-full" />
                    {badge && (
                        <span className={cn("absolute left-0 top-0 rounded-br-[14px] rounded-tl-[20px] px-3 py-2 text-[11px] font-bold leading-none", top ? "bg-bs-mint text-white" : "bg-white text-bs-mint")}>{badge}</span>
                    )}
                </div>
                <div className={cn("px-1", wide ? "mt-3" : "mt-2.5")}>
                    <p className={cn("font-bold", detail ? "text-[10px] tracking-wide text-bs-mint" : wide ? "text-[11px] text-bs-mint" : "text-[11px] text-[#82958E]")}>{label}</p>
                    <h3 className={cn("mt-1 font-bold leading-snug", wide ? "truncate text-[19px]" : "line-clamp-2 text-[14px]")}>{product.name}</h3>
                    {wide && <p className="mt-1.5 truncate text-[12px] text-[#82958E]">{product.summary}</p>}
                    <p className={cn("flex items-baseline gap-2", wide ? "mt-2.5" : "mt-3")}>
                        <span className={cn("font-bold text-bs-mint", wide ? "text-[22px]" : "text-[15px]")}>{discountRate(product)}%</span>
                        <span className={cn("font-bold", wide ? "text-[22px]" : "text-[16px]")}>{formatPrice(product.price)}</span>
                        {wide && <span className="text-[12px] text-[#A8B3AF] line-through">{formatPrice(product.originalPrice)}</span>}
                    </p>
                    {!wide && <p className="mt-0.5 text-[11px] text-[#A8B3AF] line-through">{formatPrice(product.originalPrice)}</p>}
                    {detail && (
                        <>
                            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#82958E]"><Star className="size-3 fill-[#F6C945] text-[#F6C945]" />{product.rating.toFixed(1)} ({product.reviewCount})</p>
                            <span className="mt-2 inline-block rounded-md bg-[#E6F8F5] px-2.5 py-1 text-[10px] font-bold text-bs-mint">무료배송</span>
                        </>
                    )}
                </div>
            </Link>
            <button type="button" aria-label={wished ? "찜 해제" : "찜하기"} aria-pressed={wished} onClick={() => toggleWish(product.id)}
                className="absolute right-2.5 top-2.5 flex size-7 items-center justify-center">
                <Heart className={cn("size-5", wished ? "fill-rose-500 text-rose-500" : "text-[#6B7280]")} strokeWidth={1.5} />
            </button>
        </article>
    );
}
