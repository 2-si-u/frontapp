"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import { getProduct } from "@/api/shop/shop.data";
import ProductThumb from "../ProductThumb";
import { cn } from "@/lib/utils";

export interface ProductChoice {
    key: string;
    productId: number;
    desc: string;
    disabled?: boolean;
}

interface ProductPickerProps {
    choices: ProductChoice[];
    selected?: ProductChoice;
    onSelect: (key: string) => void;
    emptyTitle: string;
    emptyDesc: string;
    dialogTitle: string;
    className: string;
}

// 작성 대상 상품을 보여주고 바꾸는 민트색 박스
export default function ProductPicker({ choices, selected, onSelect, emptyTitle, emptyDesc, dialogTitle, className }: ProductPickerProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const product = selected ? getProduct(selected.productId) : undefined;

    return (
        <div className={`flex h-31.5 items-center gap-6 rounded-[20px] bg-[#E6F8F5] px-6 ${className}`}>
            {product ? (
                <ProductThumb emoji={product.emoji} tint={product.tint} src={product.images[0]} alt={product.name} size="sm" className="size-22 shrink-0 rounded-[14px]" />
            ) : (
                <span className="flex size-22 shrink-0 items-center justify-center rounded-[14px] bg-[#B8ECE3] text-center text-[20px] font-bold leading-7 text-[#00BFA5]" aria-hidden="true">BABY<br />SHOP</span>
            )}
            <div className="min-w-0 flex-1" aria-live="polite">
                <p className="truncate text-xl font-bold">{product ? product.name : emptyTitle}</p>
                <p className="mt-2 truncate text-[20px] text-[#7C8B87]">{selected ? selected.desc : emptyDesc}</p>
            </div>
            <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
                className="h-13 w-37.5 shrink-0 rounded-2xl border border-black/5 bg-white text-[20px] font-bold transition hover:border-bs-mint">
                {product ? "상품 변경" : "상품 선택"}
            </button>

            <dialog ref={dialog} aria-label={dialogTitle} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
                className="m-auto w-140 rounded-3xl bg-white p-0 text-[#263D37] backdrop:bg-black/40">
                <div className="p-7">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">{dialogTitle}</h2>
                        <button type="button" aria-label="닫기" onClick={() => dialog.current?.close()}><X className="size-5" /></button>
                    </div>
                    {choices.length === 0 ? (
                        <p className="py-14 text-center text-[20px] text-[#7C8B87]">선택할 수 있는 상품이 없어요.</p>
                    ) : (
                        <ul className="mt-5 max-h-110 space-y-2 overflow-y-auto">
                            {choices.map((c) => {
                                const p = getProduct(c.productId);
                                if (!p) return null;
                                return (
                                    <li key={c.key}>
                                        <button type="button" disabled={c.disabled} aria-pressed={selected?.key === c.key}
                                            onClick={() => { onSelect(c.key); dialog.current?.close(); }}
                                            className={cn("flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition disabled:opacity-45",
                                                selected?.key === c.key ? "border-bs-mint bg-[#E6F8F5]" : "border-black/8 enabled:hover:border-bs-mint")}>
                                            <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} size="sm" className="size-14 shrink-0 rounded-xl" />
                                            <span className="min-w-0">
                                                <span className="block truncate text-[20px] font-bold">{p.name}</span>
                                                <span className="mt-1 block truncate text-[20px] text-[#7C8B87]">{c.desc}</span>
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </dialog>
        </div>
    );
}
