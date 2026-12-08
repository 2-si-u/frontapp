"use client";

import { FormEvent, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Star } from "lucide-react";
import { orderDate, SAMPLE_ORDERS, toHistory } from "@/api/shop/shop.history";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import PhotoField from "./PhotoField";
import ProductPicker, { ProductChoice } from "./ProductPicker";
import { count, FieldLabel, FormActions, INPUT, WriteShell } from "./WriteParts";
import useWriteSession, { today } from "./useWriteSession";
import { cn } from "@/lib/utils";
import { formatFullDate } from "@/lib/format";

const RATING_TEXT = ["별점을 선택해 주세요", "별로예요", "그저 그래요", "보통이에요", "좋아요", "아주 좋아요"];

export default function ReviewWritePage() {
    const params = useSearchParams();
    const productId = Number(params.get("productId")) || undefined;
    const orderNumber = params.get("order") ?? undefined;
    const { version, cancel, done } = useWriteSession();

    return (
        <WriteShell title="리뷰 작성" desc="직접 사용해 본 솔직한 경험을 다른 엄마·아빠에게 들려주세요.">
            <ReviewForm key={`${productId}-${orderNumber}-${version}`} productId={productId} orderNumber={orderNumber} onCancel={cancel} onDone={done} />
        </WriteShell>
    );
}

interface ReviewFormProps {
    productId?: number;
    orderNumber?: string;
    onCancel: () => void;
    onDone: (href: string) => void;
}

function ReviewForm({ productId, orderNumber, onCancel, onDone }: ReviewFormProps) {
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
            return {
                key: `${order.number}|${item.productId}|${item.option}`,
                productId: item.productId,
                option: item.option,
                orderNumber: order.number,
                disabled: written,
                desc: `${item.option} · ${formatFullDate(orderDate(order.number))} 구매 · 주문번호 ${order.number}${written ? " · 작성 완료" : ""}`,
            } satisfies ProductChoice & { option: string; orderNumber: string };
        }));

    const preset = choices.find((c) => !c.disabled && c.productId === productId && (!orderNumber || c.orderNumber === orderNumber));
    const selected = choices.find((c) => !c.disabled && c.key === (picked ?? preset?.key));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (submitted.current) return;
        if (!selected) return showToast("리뷰를 작성할 상품을 선택해 주세요.");
        if (!rating) return showToast("별점을 선택해 주세요.");
        if (!title.trim()) return showToast("리뷰 제목을 입력해 주세요.");
        if (!content.trim()) return showToast("리뷰 내용을 입력해 주세요.");

        submitted.current = true;
        const saved = useBoardStore.getState().addReview({
            id: Date.now(), author: "나", rating, date: today(), title: title.trim(), content: content.trim(),
            productId: selected.productId, option: selected.option, orderNumber: selected.orderNumber, photos,
        });
        if (!saved) {
            submitted.current = false;
            return showToast("저장 공간이 부족해요. 사진을 줄여 주세요.");
        }
        showToast("리뷰를 등록했어요.");
        onDone(`/shop/${selected.productId}#sec-review`);
    };

    return (
        <form onSubmit={submit}>
            <ProductPicker className="mt-13" choices={choices} selected={selected} onSelect={setPicked} dialogTitle="구매 상품 선택"
                emptyTitle="리뷰를 작성할 구매 상품을 선택해 주세요"
                emptyDesc={productId && !preset ? "이 상품은 구매 내역이 없거나 이미 리뷰를 작성했어요." : "구매 옵션과 주문 정보를 함께 확인할 수 있어요."} />

            <FieldLabel id="rating-label" required className="mt-11">상품은 어떠셨나요?</FieldLabel>
            <div className="mt-9 flex h-33 flex-col items-center rounded-[20px] bg-[#00BFA5] pt-5">
                <div role="radiogroup" aria-labelledby="rating-label" className="flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className="cursor-pointer rounded px-1 focus-within:ring-2 focus-within:ring-white">
                            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} aria-label={`${n}점`} className="sr-only" />
                            <Star className={cn("size-9 text-[#FFF07F]", n <= rating && "fill-[#FFF07F]")} aria-hidden="true" />
                        </label>
                    ))}
                </div>
                <p className="mt-4 text-[20px] font-bold text-white" aria-live="polite">{RATING_TEXT[rating]}</p>
            </div>

            <FieldLabel htmlFor="review-title" required className="mt-10">리뷰 제목</FieldLabel>
            <input id="review-title" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} placeholder="리뷰 제목을 입력해 주세요" className={`${INPUT} mt-4 h-16`} />
            <p className="mt-4.5 pr-7.5 text-right text-[20px] leading-7 text-[#7C8B87]">{count(title, 100)}</p>

            <FieldLabel htmlFor="review-content" required className="mt-4.5">리뷰 내용</FieldLabel>
            <div className="relative mt-4">
                <textarea id="review-content" value={content} maxLength={2000} onChange={(e) => setContent(e.target.value)} placeholder="사용감, 사이즈, 만족했던 점 등을 자유롭게 작성해 주세요."
                    className={`${INPUT} block h-55 resize-none pb-18 pt-6 leading-8`} />
                <p className="pointer-events-none absolute bottom-9 right-13 text-[20px] leading-7 text-[#7C8B87]">{count(content, 2000)}</p>
            </div>

            <FieldLabel className="mt-10.5">사진 첨부</FieldLabel>
            <div className="mt-6.5"><PhotoField photos={photos} onChange={setPhotos} /></div>

            <FormActions className="mt-33" submitLabel="리뷰 등록하기" onCancel={onCancel} />
        </form>
    );
}
