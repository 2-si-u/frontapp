"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { Product } from "@/types/shop/shop.type";
import { getReviews } from "@/api/shop/shop.detail";
import ProductThumb from "../ProductThumb";
import Pagination from "./Pagination";
import SectionTitle from "./SectionTitle";
import useBoardStore from "@/stores/shop/useBoardStore";
import { cn } from "@/lib/utils";
import { formatFullDate } from "@/lib/format";

const PER_PAGE = 3;
const PHOTO_SLOTS = 3;

// 시안의 점수 분포(128건 중 4점 21, 3점 4, 2·1점 0)를 상품의 리뷰 수에 맞춰 환산
function distribution(total: number): [score: number, count: number][] {
    const four = Math.round((total * 21) / 128);
    const three = Math.round((total * 4) / 128);
    return [[5, total - four - three], [4, four], [3, three], [2, 0], [1, 0]];
}

export default function ReviewSection({ product }: { product: Product }) {
    const router = useRouter();
    const allMine = useBoardStore((s) => s.reviews);
    const [page, setPage] = useState(1);

    // 내가 쓴 리뷰를 맨 앞에 두고 개수·평점·분포에도 더한다.
    const mine = allMine.filter((r) => r.productId === product.id);
    const total = product.reviewCount + mine.length;
    const rating = mine.length
        ? Math.round(((product.rating * product.reviewCount + mine.reduce((sum, r) => sum + r.rating, 0)) / total) * 10) / 10
        : product.rating;
    const dist = distribution(product.reviewCount).map(([score, n]) => [score, n + mine.filter((r) => r.rating === score).length] as const);
    const max = Math.max(1, ...dist.map(([, n]) => n));
    const reviews = [
        ...mine.map((r) => ({ ...r, photo: r.photos[0] as string | undefined })),
        ...getReviews(product.id).map((r) => ({
            ...r,
            option: product.options[(r.id - 1) % product.options.length].name,
            photo: r.photo ? product.images[(r.id - 1) % product.images.length] : undefined,
        })),
    ];
    const pages = Math.ceil(reviews.length / PER_PAGE);
    const items = reviews.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    // 후기 사진이 모자란 칸은 반투명 박스로 채운다
    const photos = reviews.some((r) => r.photo) ? product.images.slice(0, 2) : [];

    return (
        <div className="px-3">
            <SectionTitle
                eyebrow="REVIEW" title="함께 써본 엄마들의 이야기" desc="먼저 사용해 본 엄마들의 솔직한 이야기를 만나보세요."
                action={
                    <button type="button" onClick={() => router.push(`/shop/review?productId=${product.id}`)}
                        className="h-12 rounded-full border border-bs-mint bg-white px-10 text-[20px] font-bold text-bs-mint transition hover:bg-bs-mint hover:text-white">
                        리뷰 작성하기
                    </button>
                }
            />

            <div className="grid grid-cols-1 gap-8 rounded-3xl bg-[#7359D9] px-8 py-10 text-white md:grid-cols-[1fr_1.45fr_1.85fr] md:items-center md:gap-12 md:px-12">
                <div className="text-center">
                    <p className="text-[40px] font-bold leading-none">{rating}</p>
                    <p className="mt-4 flex justify-center gap-1" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-5 fill-bs-yellow text-bs-yellow" />)}</p>
                    <p className="mt-4 text-[20px]">{total}개의 소중한 리뷰</p>
                </div>
                <ul className="space-y-3 text-[20px]">
                    {dist.map(([score, n]) => (
                        <li key={score} className="flex items-center gap-4">
                            <span className="w-6 shrink-0">{score}점</span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#E9E9E9]">
                                <span className="block h-full rounded-full bg-bs-mint" style={{ width: `${(n / max) * 100}%` }} />
                            </span>
                            <span className="w-8 shrink-0 text-right">{n}</span>
                        </li>
                    ))}
                </ul>
                <div>
                    <p className="mb-4 text-[20px] font-bold">사진으로 만나는 사용 후기</p>
                    <div className="grid max-w-115 grid-cols-3 gap-3.5">
                        {Array.from({ length: PHOTO_SLOTS }, (_, i) => photos[i] ? (
                            <ProductThumb key={i} emoji={product.emoji} tint={product.tint} src={photos[i]} alt={`${product.name} 후기 사진 ${i + 1}`} size="sm" className="aspect-[1.48/1] w-full rounded-xl" />
                        ) : (
                            <div key={i} className="aspect-[1.48/1] w-full rounded-xl bg-white/45" aria-hidden="true" />
                        ))}
                    </div>
                </div>
            </div>

            <h3 className="mt-16 mb-5 text-xl font-bold tracking-tight text-bs-ink">전체 리뷰 <span className="text-bs-mint">{total}</span></h3>

            <ul className="space-y-4">
                {items.map((r) => (
                    <li key={r.id} className="flex justify-between gap-6 rounded-3xl border border-black/5 bg-white p-7 md:px-9">
                        <div className="min-w-0 text-bs-ink">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <p className="flex gap-0.5" aria-label={`별점 ${r.rating}점`}>
                                    {[0, 1, 2, 3, 4].map((i) => <Star key={i} className={cn("size-4", i < r.rating ? "fill-[#EDBB3A] text-[#EDBB3A]" : "text-gray-300")} />)}
                                </p>
                                <p className="text-[20px] text-bs-sub">{r.author} · 구매 인증 · {formatFullDate(r.date)}</p>
                            </div>
                            <p className="mt-4 break-keep text-[20px] font-bold">{r.title}</p>
                            <p className="mt-2 whitespace-pre-line break-words text-[20px] leading-7 text-bs-ink/80">{r.content}</p>
                            <p className="mt-4 inline-block rounded-full bg-[#F8F9F6] px-3 py-1 text-[20px] text-bs-sub">선택 옵션 | {r.option}</p>
                        </div>
                        {r.photo && (
                            <ProductThumb emoji={product.emoji} tint={product.tint} src={r.photo} alt={`${r.author} 후기 사진`} size="sm" className="h-22 w-27 shrink-0 self-center rounded-2xl" />
                        )}
                    </li>
                ))}
            </ul>

            <Pagination label="리뷰 페이지" page={page} pages={pages} onChange={setPage} />
        </div>
    );
}
