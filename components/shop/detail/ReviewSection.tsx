"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Product } from "@/types/shop/shop.type";
import { REVIEWS } from "@/api/shop/shop.data";
import ProductThumb from "../ProductThumb";
import Pagination from "./Pagination";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { cn } from "@/lib/utils";

const PER_PAGE = 3;

// 시안의 점수 분포(128건 중 4점 21, 3점 4, 2·1점 0)를 상품의 리뷰 수에 맞춰 환산
function distribution(total: number): [score: number, count: number][] {
    const four = Math.round((total * 21) / 128);
    const three = Math.round((total * 4) / 128);
    return [[5, total - four - three], [4, four], [3, three], [2, 0], [1, 0]];
}

export default function ReviewSection({ product }: { product: Product }) {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [page, setPage] = useState(1);

    const dist = distribution(product.reviewCount);
    const max = Math.max(1, ...dist.map(([, n]) => n));
    const pages = Math.ceil(REVIEWS.length / PER_PAGE);
    const items = REVIEWS.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    return (
        <div className="px-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-[32px] font-bold text-[#2A4B43]">함께 써본 엄마들의 이야기</h2>
                    <p className="mt-4 text-[13px] text-bs-sub">먼저 사용해 본 엄마들의 솔직한 이야기를 만나보세요.</p>
                </div>
                <button type="button" onClick={() => showToast("구매 후 리뷰를 작성할 수 있어요.")}
                    className="h-13 w-50 rounded-full border border-bs-mint text-[15px] font-bold text-bs-mint transition hover:bg-bs-mint hover:text-white">
                    리뷰 작성하기
                </button>
            </div>

            <div className="mt-11 grid grid-cols-1 gap-8 rounded-3xl bg-[#7358D9] px-8 py-8 text-white md:grid-cols-[1fr_1.45fr_1.85fr] md:items-center md:gap-12">
                <div className="text-center">
                    <p className="text-[32px] font-bold leading-none">{product.rating}</p>
                    <p className="mt-6 flex justify-center gap-1">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-5 fill-bs-yellow text-bs-yellow" />)}</p>
                    <p className="mt-4 text-[13px]">{product.reviewCount}개의 소중한 리뷰</p>
                </div>
                <ul className="space-y-3 text-[13px]">
                    {dist.map(([score, n]) => (
                        <li key={score} className="flex items-center gap-6">
                            <span className="w-6 shrink-0">{score}점</span>
                            <span className="h-[7px] flex-1 overflow-hidden rounded-full bg-[#E9E9E9]">
                                <span className="block h-full rounded-full bg-[#00C9A7]" style={{ width: `${(n / max) * 100}%` }} />
                            </span>
                            <span className="w-8 shrink-0 text-center">{n}</span>
                        </li>
                    ))}
                </ul>
                <div>
                    <p className="mb-4 text-sm font-bold">사진으로 만나는 사용 후기</p>
                    <div className="grid max-w-115 grid-cols-3 gap-3.5">
                        {[0, 1, 2].map((i) => {
                            const src = product.images[i];
                            return i < 2 && src ? (
                                <ProductThumb key={i} emoji={product.emoji} tint={product.tint} src={src} alt={`${product.name} 후기 사진 ${i + 1}`} size="sm" className="aspect-[1.48/1] w-full rounded-xl" />
                            ) : (
                                <div key={i} className="aspect-[1.48/1] w-full rounded-xl bg-white/50" aria-hidden="true" />
                            );
                        })}
                    </div>
                </div>
            </div>

            <h3 className="mt-16 mb-6 text-xl font-bold text-[#2A4B43]">전체 리뷰 {product.reviewCount}</h3>

            <ul>
                {items.map((r) => (
                    <li key={r.id} className="flex justify-between gap-6 border-b border-black/10 px-2 py-7">
                        <div className="min-w-0 text-[#2A4B43]">
                            <p className="flex gap-0.5" aria-label={`별점 ${r.rating}점`}>
                                {[0, 1, 2, 3, 4].map((i) => <Star key={i} className={cn("size-4", i < r.rating ? "fill-[#EDBB3A] text-[#EDBB3A]" : "text-gray-300")} />)}
                            </p>
                            <p className="mt-3 text-xs text-bs-sub">{r.author} · 구매 인증</p>
                            <p className="mt-2.5 text-lg font-bold">{r.title}</p>
                            <p className="mt-2.5 text-[15px] leading-relaxed">{r.content}</p>
                            <p className="mt-2.5 text-[13px] text-bs-sub">선택 옵션 | {product.options[(r.id - 1) % product.options.length].name}</p>
                        </div>
                        <div className="flex shrink-0 items-start gap-10 pt-9">
                            <span className="hidden text-sm text-bs-sub sm:block">{r.date}</span>
                            {r.photo ? (
                                <ProductThumb emoji={product.emoji} tint={product.tint} src={product.images[(r.id - 1) % product.images.length]} alt={`${r.author} 후기 사진`} size="sm" className="h-22 w-27 rounded-2xl" />
                            ) : (
                                <span className="h-22 w-27" aria-hidden="true" />
                            )}
                        </div>
                    </li>
                ))}
            </ul>

            <Pagination label="리뷰 페이지" page={page} pages={pages} onChange={setPage} />
        </div>
    );
}
