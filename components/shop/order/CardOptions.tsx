"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// card-choice.png 시안의 카드사 목록
const CARDS = ["삼성", "신한", "KB국민", "NH농협", "롯데", "BC", "우리", "하나", "현대"];
const INSTALLMENTS = ["일시불", "2개월", "3개월", "6개월"];

const label = "block text-[20px] font-bold text-[#3D5F57]";
const field = "mt-5 h-14 w-full max-w-[696px] rounded-xl border border-bs-mint bg-white px-5 text-left text-[20px]";

interface Props {
    card: string;
    installment: string;
    onCard: (card: string) => void;
    onInstallment: (installment: string) => void;
}

// 주문서에서 "카드"를 골랐을 때 펼쳐지는 영역 (card.png)
export default function CardOptions({ card, installment, onCard, onInstallment }: Props) {
    const [open, setOpen] = useState(false);
    const area = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);

    // 바깥을 누르거나 Esc 를 누르면 목록을 닫는다
    useEffect(() => {
        if (!open) return;
        const onPointer = (e: PointerEvent) => { if (!area.current?.contains(e.target as Node)) setOpen(false); };
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("keydown", onKey); };
    }, [open]);

    return (
        <div className="pb-[25px] pl-[73px] pr-4">
            <div ref={area}>
                <span id="card-label" className={cn(label, "pt-1")}>카드사 선택</span>
                <div className="relative max-w-[696px]">
                    <button ref={trigger} id="card-trigger" type="button" aria-haspopup="listbox" aria-expanded={open} aria-labelledby="card-label card-trigger"
                        onClick={() => setOpen((v) => !v)} className={cn(field, card ? "text-[#284C45]" : "text-bs-mint")}>
                        {card || "카드를 선택해 주세요."}
                    </button>
                    {open && (
                        <ul role="listbox" aria-labelledby="card-label" className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-xl border border-[#DDEBE7] bg-white p-1.5 shadow-lg">
                            {CARDS.map((name) => (
                                <li key={name}>
                                    <button type="button" role="option" aria-selected={card === name}
                                        onClick={() => { onCard(name); setOpen(false); trigger.current?.focus(); }}
                                        className={cn("h-10 w-full rounded-lg px-3.5 text-left text-[20px] hover:bg-[#F0F8F5] focus-visible:bg-[#F0F8F5]", card === name ? "bg-[#F0F8F5] font-bold text-bs-mint" : "text-[#3D5F57]")}>
                                        {name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <label className={cn(label, "mt-10")}>
                할부 선택
                <select value={installment} onChange={(e) => onInstallment(e.target.value)} className={cn(field, "block cursor-pointer appearance-none px-6.5 font-normal text-bs-sub")}>
                    {INSTALLMENTS.map((v) => <option key={v}>{v}</option>)}
                </select>
            </label>
        </div>
    );
}
