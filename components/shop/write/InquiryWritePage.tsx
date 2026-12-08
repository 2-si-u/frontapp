"use client";

import { FormEvent, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { formatPrice, PRODUCTS } from "@/api/shop/shop.data";
import { InquiryType } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import Checkbox from "../order/Checkbox";
import PhotoField from "./PhotoField";
import ProductPicker, { ProductChoice } from "./ProductPicker";
import { count, FieldLabel, FormActions, INPUT, WriteShell } from "./WriteParts";
import useWriteSession, { today } from "./useWriteSession";
import { cn } from "@/lib/utils";

const TYPES: InquiryType[] = ["상품 정보", "옵션·사이즈", "재입고", "기타"];

const CHOICES: ProductChoice[] = PRODUCTS.map((p) => ({ key: String(p.id), productId: p.id, desc: `${p.brand} · ${formatPrice(p.price)}` }));

export default function InquiryWritePage() {
    const productId = Number(useSearchParams().get("productId")) || undefined;
    const { version, cancel, done } = useWriteSession();

    return (
        <WriteShell title="상품 문의 작성" desc="상품에 대해 궁금한 점을 남겨주세요. 확인 후 답변드릴게요.">
            <InquiryForm key={`${productId}-${version}`} productId={productId} onCancel={cancel} onDone={done} />
        </WriteShell>
    );
}

function InquiryForm({ productId, onCancel, onDone }: { productId?: number; onCancel: () => void; onDone: (href: string) => void }) {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [picked, setPicked] = useState<string | null>(null);
    const [type, setType] = useState<InquiryType>(TYPES[0]);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [photos, setPhotos] = useState<string[]>([]);
    const [secret, setSecret] = useState(false);
    const submitted = useRef(false);

    const selected = CHOICES.find((c) => c.key === (picked ?? String(productId)));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (submitted.current) return;
        if (!selected) return showToast("문의할 상품을 선택해 주세요.");
        if (!title.trim()) return showToast("문의 제목을 입력해 주세요.");
        if (!content.trim()) return showToast("문의 내용을 입력해 주세요.");

        submitted.current = true;
        const saved = useBoardStore.getState().addInquiry({
            id: Date.now(), productId: selected.productId, type, title: title.trim(), content: content.trim(), date: today(), photos, secret,
        });
        if (!saved) {
            submitted.current = false;
            return showToast("저장 공간이 부족해요. 사진을 줄여 주세요.");
        }
        showToast("문의를 등록했어요.");
        onDone(`/shop/${selected.productId}#sec-inquiry`);
    };

    return (
        <form onSubmit={submit}>
            <ProductPicker className="mt-13" choices={CHOICES} selected={selected} onSelect={setPicked} dialogTitle="상품 선택"
                emptyTitle="문의할 상품을 선택해 주세요" emptyDesc="상품 상세페이지에서 이동하면 자동으로 표시됩니다." />

            <FieldLabel id="type-label" required className="mt-11">문의 유형</FieldLabel>
            <div role="radiogroup" aria-labelledby="type-label" className="mt-4.5 grid grid-cols-4 gap-5">
                {TYPES.map((t) => (
                    <label key={t} className={cn("flex h-13 cursor-pointer items-center justify-center rounded-2xl border text-[20px] font-bold transition focus-within:ring-2 focus-within:ring-[#00B894]/40",
                        type === t ? "border-[#00B894] bg-[#00B894] text-white" : "border-black/8 hover:border-bs-mint")}>
                        <input type="radio" name="inquiry-type" checked={type === t} onChange={() => setType(t)} className="sr-only" />
                        {t}
                    </label>
                ))}
            </div>

            <FieldLabel htmlFor="inquiry-title" required className="mt-13">문의 제목</FieldLabel>
            <input id="inquiry-title" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} placeholder="궁금한 내용을 제목으로 입력해 주세요" className={`${INPUT} mt-4 h-16 !px-10`} />
            <p className="mt-1 pr-7.5 text-right text-[20px] leading-7 text-[#7C8B87]">{count(title, 100)}</p>

            <FieldLabel htmlFor="inquiry-content" required className="mt-7.5">문의 내용</FieldLabel>
            <div className="relative mt-4">
                <textarea id="inquiry-content" value={content} maxLength={2000} onChange={(e) => setContent(e.target.value)}
                    placeholder={"상품명과 옵션 등 문의 내용을 자세히 작성해 주세요.\n주문·배송·교환 관련 문의는 고객센터 1:1 문의를 이용해 주세요."}
                    className={`${INPUT} block h-60 resize-none !px-10 pb-18 pt-6 leading-[34px]`} />
                <p className="pointer-events-none absolute bottom-6 right-13 text-[20px] leading-7 text-[#7C8B87]">{count(content, 2000)}</p>
            </div>

            <FieldLabel className="mt-10.5">사진 첨부</FieldLabel>
            <div className="mt-7"><PhotoField photos={photos} onChange={setPhotos} /></div>

            <label className="mt-9 flex w-fit cursor-pointer gap-5">
                <Checkbox checked={secret} onChange={(e) => setSecret(e.target.checked)} aria-describedby="secret-desc" />
                <span>
                    <span className="block text-[20px] font-medium leading-6">비밀글로 작성하기</span>
                    <span id="secret-desc" className="mt-3 block text-[20px] text-[#7C8B87]">비밀글은 작성자와 답변 담당자만 확인할 수 있어요.</span>
                </span>
            </label>

            <FormActions className="mt-28" submitLabel="문의 등록하기" onCancel={onCancel} />
        </form>
    );
}
