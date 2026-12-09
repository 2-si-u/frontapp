"use client";

import { FormEvent, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { formatPrice, getProduct, PRODUCTS } from "@/api/shop/shop.data";
import { InquiryType } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import PhotoField from "../write/PhotoField";
import useWriteSession, { today } from "../write/useWriteSession";
import Checkbox from "../order/Checkbox";
import ProductThumb from "../ProductThumb";
import { MobileBar, MobileMain } from "./MobileShell";
import { cn } from "@/lib/utils";

const TYPES: InquiryType[] = ["상품 정보", "옵션·사이즈", "재입고", "기타"];
const field = "w-full rounded-2xl border border-[#E1E9E6] bg-white px-4 text-[14px] outline-none placeholder:text-[#A0AEA9] focus:border-bs-mint";

// 상품 문의 작성. 리뷰 작성 시안과 같은 모양으로 만든 모바일 화면
export default function MobileInquiryWrite() {
    const productId = Number(useSearchParams().get("productId")) || undefined;
    const { version, cancel, done } = useWriteSession();
    return (
        <MobileMain>
            <MobileBar title="상품 문의 작성" />
            <InquiryForm key={`${productId}-${version}`} productId={productId} onCancel={cancel} onDone={done} />
        </MobileMain>
    );
}

function InquiryForm({ productId, onCancel, onDone }: { productId?: number; onCancel: () => void; onDone: (href: string) => void }) {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [picked, setPicked] = useState<number | undefined>(productId);
    const [type, setType] = useState<InquiryType>(TYPES[0]);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [photos, setPhotos] = useState<string[]>([]);
    const [secret, setSecret] = useState(false);
    const submitted = useRef(false);
    const product = picked ? getProduct(picked) : undefined;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (submitted.current) return;
        if (!product) return showToast("문의할 상품을 선택해 주세요.");
        if (!title.trim()) return showToast("문의 제목을 입력해 주세요.");
        if (!content.trim()) return showToast("문의 내용을 입력해 주세요.");
        submitted.current = true;
        const saved = useBoardStore.getState().addInquiry({ id: new Date().getTime(), productId: product.id, type, title: title.trim(), content: content.trim(), date: today(), photos, secret });
        if (!saved) { submitted.current = false; return showToast("저장 공간이 부족해요. 사진을 줄여 주세요."); }
        showToast("문의를 등록했어요.");
        onDone(`/shop/${product.id}#sec-inquiry`);
    };

    return (
        <form onSubmit={submit} className="px-5 pb-10 pt-6">
            <div className="rounded-2xl bg-[#F3F6F4] px-4 py-4">
                {product && (
                    <div className="mb-3 flex items-center gap-4">
                        <ProductThumb emoji={product.emoji} tint={product.tint} src={product.images[0]} alt={product.name} size="sm" className="size-16 shrink-0 rounded-xl" />
                        <div className="min-w-0"><p className="truncate text-[14px] font-bold">{product.name}</p><p className="mt-1 text-[11px] text-[#82958E]">{product.brand} · {formatPrice(product.price)}</p></div>
                    </div>
                )}
                <label className="block text-[12px] text-[#82958E]">
                    {product ? "다른 상품에 문의하려면 바꿔 주세요" : "문의할 상품을 선택해 주세요"}
                    <select value={picked ?? ""} onChange={(e) => setPicked(Number(e.target.value) || undefined)} className="mt-2 h-11 w-full rounded-xl border border-[#E1E9E6] bg-white px-3 text-[13px] text-[#284C45]">
                        <option value="">상품 선택</option>
                        {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </label>
            </div>

            <p id="m-type-label" className="mt-8 text-[14px] font-bold">문의 유형 *</p>
            <div role="radiogroup" aria-labelledby="m-type-label" className="mt-3 grid grid-cols-2 gap-2.5">
                {TYPES.map((t) => (
                    <label key={t} className={cn("flex h-11 cursor-pointer items-center justify-center rounded-full border text-[13px] font-bold", type === t ? "border-bs-mint bg-bs-mint text-white" : "border-[#E1E9E6]")}>
                        <input type="radio" name="inquiry-type" checked={type === t} onChange={() => setType(t)} className="sr-only" />{t}
                    </label>
                ))}
            </div>

            <label htmlFor="m-inq-title" className="mt-8 block text-[14px] font-bold">문의 제목 *</label>
            <div className="relative mt-3">
                <input id="m-inq-title" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} placeholder="궁금한 내용을 제목으로 입력해 주세요" className={cn(field, "h-[52px]")} />
                <span className="pointer-events-none absolute bottom-1.5 right-4 text-[10px] text-[#82958E]">{title.length} / 100</span>
            </div>

            <label htmlFor="m-inq-content" className="mt-8 block text-[14px] font-bold">문의 내용 *</label>
            <div className="relative mt-3">
                <textarea id="m-inq-content" value={content} maxLength={2000} onChange={(e) => setContent(e.target.value)} placeholder="상품명과 옵션 등 문의 내용을 자세히 작성해 주세요." className={cn(field, "block h-44 resize-none pb-8 pt-4 leading-6")} />
                <span className="pointer-events-none absolute bottom-3 right-4 text-[10px] text-[#82958E]">{content.length.toLocaleString("ko-KR")} / 2,000</span>
            </div>

            <p className="mt-8 text-[14px] font-bold">사진 첨부</p>
            <div className="mt-3"><PhotoField photos={photos} onChange={setPhotos} /></div>

            <label className="mt-8 flex cursor-pointer items-start gap-3">
                <Checkbox checked={secret} onChange={(e) => setSecret(e.target.checked)} aria-describedby="m-secret-desc" />
                <span><span className="block text-[14px] font-bold">비밀글로 작성하기</span><span id="m-secret-desc" className="mt-1 block text-[11px] text-[#82958E]">비밀글은 작성자와 답변 담당자만 확인할 수 있어요.</span></span>
            </label>

            <div className="mt-8 flex gap-3">
                <button type="button" onClick={onCancel} className="h-12 w-24 rounded-full border border-[#E1E9E6] text-[14px] font-bold">취소</button>
                <button type="submit" className="h-12 flex-1 rounded-full bg-bs-mint text-[15px] font-bold text-white">문의 등록하기</button>
            </div>
        </form>
    );
}
