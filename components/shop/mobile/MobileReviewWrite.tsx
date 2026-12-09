"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Star } from "lucide-react";
import { getProduct } from "@/api/shop/shop.data";
import { orderDate, SAMPLE_ORDERS, toHistory } from "@/api/shop/shop.history";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import PhotoField from "../write/PhotoField";
import useWriteSession, { today } from "../write/useWriteSession";
import ProductThumb from "../ProductThumb";
import { MobileBar, MobileMain } from "./MobileShell";
import { cn } from "@/lib/utils";

const RATING_TEXT = ["별점을 선택해 주세요", "별로예요", "그저 그래요", "보통이에요", "좋아요", "아주 좋아요"];
const field = "w-full rounded-2xl border border-[#E1E9E6] bg-white px-4 text-[14px] outline-none placeholder:text-[#A0AEA9] focus:border-bs-mint";

// 리뷰 작성 (mobile/review.png 시안)
export default function MobileReviewWrite() {
    const params = useSearchParams();
    const productId = Number(params.get("productId")) || undefined;
    const orderNumber = params.get("order") ?? undefined;
    const { version, cancel, done } = useWriteSession();
    return (
        <MobileMain>
            <MobileBar title="리뷰 작성" backTo="/shop/order-history" />
            <ReviewForm key={`${productId}-${orderNumber}-${version}`} productId={productId} orderNumber={orderNumber} onCancel={cancel} onDone={done} />
        </MobileMain>
    );
}

function ReviewForm({ productId, orderNumber, onCancel, onDone }: { productId?: number; orderNumber?: string; onCancel: () => void; onDone: (href: string) => void }) {
    const router = useRouter();
    const showToast = useBabyshopStore((s) => s.showToast);
    const orders = useBabyshopStore((s) => s.orders);
    const reviews = useBoardStore((s) => s.reviews);
    const [picked, setPicked] = useState<string | null>(null);
    const [rating, setRating] = useState(0);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [photos, setPhotos] = useState<string[]>([]);
    const submitted = useRef(false);

    // 입금 대기를 뺀 구매 상품. 같은 주문의 같은 옵션에는 리뷰를 한 번만 남긴다.
    const choices = [...orders.map(toHistory), ...SAMPLE_ORDERS]
        .filter((h) => h.status !== "waiting")
        .flatMap(({ order }) => order.items.map((item) => {
            const written = reviews.some((r) => r.orderNumber === order.number && r.productId === item.productId && r.option === item.option);
            return { key: `${order.number}|${item.productId}|${item.option}`, productId: item.productId, option: item.option, orderNumber: order.number, disabled: written };
        }));

    const preset = choices.find((c) => !c.disabled && c.productId === productId && (!orderNumber || c.orderNumber === orderNumber));
    const selected = choices.find((c) => !c.disabled && c.key === (picked ?? preset?.key));
    const product = selected ? getProduct(selected.productId) : undefined;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (submitted.current) return;
        if (!selected) return showToast("리뷰를 작성할 상품을 선택해 주세요.");
        if (!rating) return showToast("별점을 선택해 주세요.");
        if (!title.trim()) return showToast("리뷰 제목을 입력해 주세요.");
        if (!content.trim()) return showToast("리뷰 내용을 입력해 주세요.");
        submitted.current = true;
        const saved = useBoardStore.getState().addReview({
            id: new Date().getTime(), author: "나", rating, date: today(), title: title.trim(), content: content.trim(),
            productId: selected.productId, option: selected.option, orderNumber: selected.orderNumber, photos,
        });
        if (!saved) { submitted.current = false; return showToast("저장 공간이 부족해요. 사진을 줄여 주세요."); }
        showToast("리뷰를 등록했어요.");
        onDone(`/shop/${selected.productId}#sec-review`);
    };

    return (
        <form onSubmit={submit} className="px-5 pb-10 pt-6">
            <div className="rounded-2xl bg-[#F3F6F4] px-4 py-4">
                {product && selected ? (
                    <div className="flex items-center gap-4">
                        <ProductThumb emoji={product.emoji} tint={product.tint} src={product.images[0]} alt={product.name} size="sm" className="size-16 shrink-0 rounded-xl" />
                        <div className="min-w-0">
                            <p className="truncate text-[14px] font-bold">{product.name}</p>
                            <p className="mt-1 text-[11px] text-[#82958E]">{selected.option} · {orderDate(selected.orderNumber).replaceAll("-", ".")} 구매</p>
                            <p className="mt-1 text-[11px] font-bold">구매 상품</p>
                        </div>
                    </div>
                ) : (
                    <label className="block text-[12px] text-[#82958E]">
                        리뷰를 작성할 구매 상품을 선택해 주세요
                        <select value={picked ?? ""} onChange={(e) => setPicked(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#E1E9E6] bg-white px-3 text-[13px] text-[#284C45]">
                            <option value="">상품 선택</option>
                            {choices.filter((c) => !c.disabled).map((c) => <option key={c.key} value={c.key}>{getProduct(c.productId)?.name} · {c.option}</option>)}
                        </select>
                        {choices.every((c) => c.disabled) && <button type="button" onClick={() => router.push("/shop/order-history")} className="mt-2 text-[11px] font-bold text-bs-mint">주문 내역 보기</button>}
                    </label>
                )}
            </div>

            <div className="mt-6 flex h-36 flex-col items-center justify-center rounded-[20px] bg-[#7359D9]">
                <p id="rating-label" className="text-[13px] font-bold text-white">별점을 선택해 주세요</p>
                <div role="radiogroup" aria-labelledby="rating-label" className="mt-3 flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className="cursor-pointer px-0.5">
                            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} aria-label={`${n}점`} className="sr-only" />
                            <Star className={cn("size-9 text-[#FFEC6B]", n <= rating && "fill-[#FFEC6B]")} aria-hidden="true" />
                        </label>
                    ))}
                </div>
                <p className="mt-2 text-[11px] text-white/80" aria-live="polite">{rating ? RATING_TEXT[rating] : ""}</p>
            </div>

            <label htmlFor="m-review-title" className="mt-8 block text-[14px] font-bold">리뷰 제목 *</label>
            <div className="relative mt-3">
                <input id="m-review-title" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} placeholder="리뷰 제목을 입력해 주세요" className={cn(field, "h-[52px]")} />
                <span className="pointer-events-none absolute bottom-1.5 right-4 text-[10px] text-[#82958E]">{title.length} / 100</span>
            </div>

            <label htmlFor="m-review-content" className="mt-8 block text-[14px] font-bold">리뷰 내용 *</label>
            <div className="relative mt-3">
                <textarea id="m-review-content" value={content} maxLength={2000} onChange={(e) => setContent(e.target.value)} placeholder="사용감과 만족했던 점을 알려주세요." className={cn(field, "block h-48 resize-none pb-8 pt-4 leading-6")} />
                <span className="pointer-events-none absolute bottom-3 right-4 text-[10px] text-[#82958E]">{content.length.toLocaleString("ko-KR")} / 2,000</span>
            </div>

            <p className="mt-8 text-[14px] font-bold">사진 첨부</p>
            <div className="mt-3"><PhotoField photos={photos} onChange={setPhotos} /></div>

            <section className="mt-8 rounded-2xl bg-[#FFF8DB] px-6 py-5">
                <h2 className="text-[13px] font-bold">리뷰 작성 안내</h2>
                <p className="mt-2 text-[11px] leading-6 text-[#8B8B66]">구매한 상품에 대해 작성할 수 있어요.<br />주문 1건당 1개의 리뷰를 남길 수 있어요.<br />개인정보가 포함되지 않도록 주의해 주세요.</p>
            </section>

            <div className="mt-6 flex gap-3">
                <button type="button" onClick={onCancel} className="h-12 w-24 rounded-full border border-[#E1E9E6] text-[14px] font-bold">취소</button>
                <button type="submit" className="h-12 flex-1 rounded-full bg-bs-mint text-[15px] font-bold text-white">리뷰 등록하기</button>
            </div>
        </form>
    );
}
