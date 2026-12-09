"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { formatPrice } from "@/api/shop/shop.data";

export type PayMethod = "card" | "transfer" | "easy" | "deposit" | "phone";

// 결제 방법별로 추가로 고르는 항목. 카드번호 같은 민감 정보는 받지 않는다.
const FIELDS: Record<PayMethod, { label: string; options: string[] }[]> = {
    // 카드사·할부는 주문서에서 이미 고른다
    card: [],
    transfer: [{ label: "출금 은행", options: ["국민은행", "신한은행", "우리은행", "하나은행"] }],
    easy: [],
    deposit: [{ label: "입금 은행", options: ["국민은행", "신한은행", "우리은행", "하나은행"] }],
    phone: [{ label: "통신사", options: ["SKT", "KT", "LG U+", "알뜰폰"] }],
};

interface Props {
    method: PayMethod;
    title: string;
    amount: number;
    onClose: () => void;
    onPaid: (detail: string) => void;
}

// 테스트용 결제창: 실제 결제사와 연결되어 있지 않다.
export default function PaymentModal({ method, title, amount, onClose, onPaid }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const [values, setValues] = useState(() => FIELDS[method].map((f) => f.options[0]));
    const [paying, setPaying] = useState(false);

    useEffect(() => {
        if (!ref.current?.open) ref.current?.showModal();
    }, []);

    useEffect(() => {
        if (!paying) return;
        const timer = setTimeout(() => onPaid(values.join(" / ")), 1200);
        return () => clearTimeout(timer);
    }, [paying, values, onPaid]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setPaying(true);
    };

    return (
        <dialog ref={ref} onCancel={(e) => { e.preventDefault(); if (!paying) onClose(); }} aria-labelledby="pay-title"
            className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-3xl p-8 backdrop:bg-black/40">
            <form onSubmit={submit}>
                <h2 id="pay-title" className="text-[20px] font-bold text-[#284C45]">{title}</h2>
                <p className="mt-1 text-[20px] text-bs-sub">테스트 결제창이에요. 실제로 결제되지 않아요.</p>
                <p className="mt-5 text-right text-2xl font-bold text-bs-mint">{formatPrice(amount)}</p>
                {FIELDS[method].map((f, i) => (
                    <label key={f.label} className="mt-4 flex items-center justify-between text-[20px]">
                        {f.label}
                        <select value={values[i]} disabled={paying} onChange={(e) => setValues((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                            className="w-52 rounded-xl border border-black/10 bg-white px-3 py-2.5">
                            {f.options.map((o) => <option key={o}>{o}</option>)}
                        </select>
                    </label>
                ))}
                <div className="mt-7 flex gap-3">
                    <button type="button" disabled={paying} onClick={onClose} className="flex-1 rounded-full border border-black/10 py-3 text-[20px] font-bold disabled:opacity-40">취소</button>
                    <button type="submit" disabled={paying} className="flex-[1.6] rounded-full bg-bs-mint py-3 text-[20px] font-bold text-white disabled:opacity-60">
                        {paying ? "처리 중..." : method === "deposit" ? "입금 신청하기" : "결제 승인"}
                    </button>
                </div>
            </form>
        </dialog>
    );
}
