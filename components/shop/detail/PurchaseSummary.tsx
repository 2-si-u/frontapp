"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Heart, Minus, Plus, Share2, Star } from "lucide-react";
import { Product } from "@/types/shop/shop.type";
import { discountRate, formatPrice } from "@/api/shop/shop.data";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import ProductThumb from "../ProductThumb";
import { cn } from "@/lib/utils";


export default function PurchaseSummary({ product }: { product: Product }) {
    const router = useRouter();
    const myReviews = useBoardStore((s) => s.reviews.filter((r) => r.productId === product.id).length);
    const wished = useBabyshopStore((s) => s.wishlist.includes(product.id));
    const toggleWish = useBabyshopStore((s) => s.toggleWish);
    const addToCart = useBabyshopStore((s) => s.addToCart);
    const startCheckout = useBabyshopStore((s) => s.startCheckout);
    const showToast = useBabyshopStore((s) => s.showToast);

    const [thumb, setThumb] = useState(0);
    const [open, setOpen] = useState(false);
    const [option, setOption] = useState<string | null>(null);
    const [qty, setQty] = useState(1);

    const total = product.price * qty;

    const requireOption = () => {
        if (option) return true;
        showToast("옵션을 먼저 선택해 주세요.");
        setOpen(true);
        return false;
    };

    return (
        <section className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
            {/* 좌측 갤러리 */}
            <div className="min-w-0">
                <ProductThumb emoji={product.emoji} tint={product.tint} size="lg"
                    src={product.images[thumb] ?? product.images[0]} alt={product.name}
                    className="aspect-square w-full rounded-3xl text-[140px]" />
                {/* 사진이 5장을 넘으면 줄을 바꾸지 않고 옆으로 스크롤한다. */}
                <div className="mt-3 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
                    {product.images.map((src, i) => (
                        <button key={i} type="button" aria-label={`이미지 ${i + 1}`} onClick={() => setThumb(i)}
                            className={cn(product.images.length > 5 ? "w-[calc((100%-2.5rem)/5.4)]" : "w-[calc((100%-2rem)/5)]", "shrink-0 overflow-hidden rounded-2xl border-2 transition", thumb === i ? "border-bs-mint" : "border-transparent opacity-70 hover:opacity-100")}>
                            <ProductThumb emoji={product.emoji} tint={product.tint} src={src} alt={`${product.name} ${i + 1}`} size="sm" className="aspect-square w-full" />
                        </button>
                    ))}
                </div>
                <div className="mt-5 flex h-23 items-center gap-8 rounded-3xl bg-[#FFF6C2] pl-9">
                    <Heart className="size-7 shrink-0 text-[#A58F3B]" strokeWidth={1.5} aria-hidden="true" />
                    <div>
                        <p className="text-[20px] font-bold text-bs-ink">엄마의 쉼도, 소중한 준비니까.</p>
                        <p className="mt-2 text-[20px] text-bs-sub">매일의 휴식에 작은 포근함을 더해 주세요.</p>
                    </div>
                </div>
            </div>

            {/* 우측 정보 */}
            <div>
                <div className="flex items-start justify-between">
                    <p className="text-[20px] font-bold tracking-widest text-bs-mint">{product.brand} / MOM&apos;S COMFORT</p>
                    <button type="button" aria-label="공유하기" onClick={() => { navigator.clipboard?.writeText(window.location.href); showToast("링크를 복사했어요."); }}>
                        <Share2 className="size-4 text-bs-sub" />
                    </button>
                </div>
                <h1 className="mt-2 text-2xl font-bold">{product.name}</h1>
                <p className="mt-1 text-[20px] text-bs-sub">{product.summary}</p>
                <p className="mt-3 flex items-center gap-1.5 text-[20px]">
                    {[0, 1, 2, 3, 4].map((i) => <Star key={i} className={cn("size-3.5", i < Math.round(product.rating) ? "fill-bs-yellow text-yellow-400" : "text-gray-300")} />)}
                    <b>{product.rating}</b>
                    <span className="text-bs-sub">리뷰 {product.reviewCount + myReviews}개 보기</span>
                </p>

                <p className="mt-6 text-[20px] text-bs-sub line-through">{formatPrice(product.originalPrice)}</p>
                <p className="flex items-baseline gap-3">
                    <span className="text-2xl font-bold text-bs-mint">{discountRate(product)}%</span>
                    <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
                </p>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-bs-yellow px-4 py-3 text-[20px]">
                    <span className="font-bold">5,000원 할인쿠폰 <span className="font-normal text-bs-ink/60">첫 구매 쿠폰</span></span>
                    <button type="button" onClick={() => showToast("쿠폰을 받았어요 🎟️")} className="font-bold underline-offset-2 hover:underline">받기</button>
                </div>

                <dl className="mt-4 divide-y divide-black/5 border-y border-black/5 text-[20px]">
                    {[["배송비", "무료배송"], ["적립", "구매 금액의 1% 적립"], ["배송", "평일 오후 2시 이전 주문 시 당일 출고"]].map(([k, v]) => (
                        <div key={k} className="flex gap-6 py-2.5"><dt className="w-14 text-bs-sub">{k}</dt><dd>{v}</dd></div>
                    ))}
                </dl>

                {/* 옵션 선택 */}
                <p className="mt-5 text-[20px] font-bold text-bs-sub">색상 선택</p>
                <div className="relative mt-2">
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open}
                        className="flex w-full items-center justify-between rounded-2xl border border-black/10 px-4 py-3 text-[20px]">
                        <span className={option ? "" : "text-bs-sub"}>{option ?? "옵션을 선택해 주세요"}</span>
                        <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
                    </button>
                    {open && (
                        <ul role="listbox" className="absolute z-10 mt-2 w-full overflow-hidden rounded-2xl border border-black/5 bg-white py-1 shadow-lg">
                            {product.options.map((o) => (
                                <li key={o.name}>
                                    <button type="button" role="option" aria-selected={option === o.name}
                                        onClick={() => { setOption(o.name); setOpen(false); }}
                                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[20px] hover:bg-bs-mint-soft">
                                        <span className="size-4 rounded-full border border-black/10" style={{ backgroundColor: o.swatch }} />
                                        <span className="flex-1">{o.name}</span>
                                        {option === o.name && <Check className="size-4 text-bs-mint" />}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {option && (
                    <div className="mt-3 flex items-center justify-between rounded-2xl bg-bs-cream px-4 py-3">
                        <div>
                            <p className="text-[20px] font-semibold">{option}</p>
                            <p className="text-[20px] text-bs-sub">{formatPrice(product.price)}</p>
                        </div>
                        <div className="flex items-center gap-3 rounded-full bg-white px-2 py-1">
                            <button type="button" aria-label="수량 감소" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="disabled:opacity-30"><Minus className="size-3.5" /></button>
                            <span className="w-5 text-center text-[20px] font-semibold" aria-live="polite">{qty}</span>
                            <button type="button" aria-label="수량 증가" disabled={qty >= 10} onClick={() => setQty((q) => q + 1)} className="disabled:opacity-30"><Plus className="size-3.5" /></button>
                        </div>
                    </div>
                )}

                <div className="mt-5 flex items-end justify-between">
                    <span className="text-[20px] text-bs-sub">총 상품 금액</span>
                    <span className="text-2xl font-bold">{formatPrice(option ? total : 0)}</span>
                </div>

                <div className="mt-5 flex gap-3">
                    <button type="button" aria-label={wished ? "찜 해제" : "찜하기"} aria-pressed={wished} onClick={() => toggleWish(product.id)}
                        className="flex size-12 shrink-0 items-center justify-center rounded-full border border-black/10 transition hover:bg-bs-cream">
                        <Heart className={cn("size-5", wished ? "fill-rose-500 text-rose-500" : "text-bs-sub")} />
                    </button>
                    <button type="button" onClick={() => requireOption() && addToCart({ productId: product.id, option: option!, quantity: qty })}
                        className="h-12 flex-1 rounded-full border border-bs-mint text-[20px] font-bold text-bs-mint transition hover:bg-bs-mint-soft">
                        장바구니
                    </button>
                    <button type="button"
                        onClick={() => { if (!requireOption()) return; startCheckout([{ productId: product.id, option: option!, quantity: qty }]); router.push("/shop/order-form"); }}
                        className="h-12 flex-[1.4] rounded-full bg-bs-mint text-[20px] font-bold text-white transition hover:brightness-95">
                        바로 구매하기
                    </button>
                </div>
                <button type="button" onClick={() => router.push("/shop")} className="mt-4 text-[20px] text-bs-sub underline-offset-2 hover:underline">← 쇼핑 계속하기</button>
            </div>
        </section>
    );
}
