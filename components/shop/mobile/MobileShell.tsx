"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Menu, ShoppingBag } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { cn } from "@/lib/utils";

// 모바일 시안의 글자색
export const INK = "text-[#284C45]";
export const SUB = "text-[#82958E]";

interface MobileBarProps {
    title: string;
    // 장바구니·전체 카테고리 아이콘을 보여 줄지
    actions?: boolean;
    // 뒤로 갈 기록이 없을 때 이동할 주소
    backTo?: string;
}

// 앱처럼 보이는 상단바: 뒤로가기 · 제목 · (장바구니 · 메뉴)
export function MobileBar({ title, actions = false, backTo = "/shop" }: MobileBarProps) {
    const router = useRouter();
    const count = useBabyshopStore((s) => s.cart.reduce((sum, c) => sum + c.quantity, 0));
    const goBack = () => (window.history.length > 1 ? router.back() : router.push(backTo));

    return (
        <header className="sticky top-0 z-30 grid h-14 grid-cols-[72px_1fr_72px] items-center border-b border-[#E6E9E8] bg-white px-4">
            <button type="button" aria-label="뒤로 가기" onClick={goBack} className="flex size-9 items-center justify-center text-[#4B5563]"><ChevronLeft className="size-6" strokeWidth={1.6} /></button>
            <h1 className="text-center text-[17px] font-bold text-[#232B45]">{title}</h1>
            {actions ? (
                <div className="flex items-center justify-end gap-4 text-[#4B5563]">
                    <Link href="/shop/cart" aria-label="장바구니" className="relative">
                        <ShoppingBag className="size-5.5" strokeWidth={1.5} />
                        {count > 0 && <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-bs-mint text-[9px] font-bold text-white">{count}</span>}
                    </Link>
                    <Link href="/shop/category" aria-label="전체 카테고리"><Menu className="size-5.5" strokeWidth={1.5} /></Link>
                </div>
            ) : <span />}
        </header>
    );
}

// 모바일 본문 폭: 시안 폭(360px)에 맞추고, 더 넓은 폰에서는 가운데 정렬로 늘어나지 않게 한다.
export function MobileMain({ children, className }: { children: ReactNode; className?: string }) {
    return <main className={cn("mx-auto w-full max-w-[600px] min-w-0 bg-white pb-16 text-[#284C45]", className)}>{children}</main>;
}

// 하단에 붙는 고정 바 (상품 상세 구매 버튼 등)
export function BottomBar({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <div className={cn("fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E9E8] bg-white", className)}>
            <div className="mx-auto flex w-full max-w-[600px] items-center gap-3 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">{children}</div>
        </div>
    );
}

const STEPS = ["장바구니", "주문서 작성", "주문 완료"];

// 장바구니 · 주문서 · 주문 완료 진행 표시 (01 > 02 > 03)
export function StepBar({ step }: { step: 1 | 2 | 3 }) {
    return (
        <ol className="flex items-center justify-between rounded-2xl bg-[#F1F6F4] px-3.5 py-2.5 text-[11px]">
            {STEPS.map((label, i) => (
                <li key={label} aria-current={step === i + 1 ? "step" : undefined} className="flex items-center gap-1.5">
                    <span className={cn("flex size-6 items-center justify-center rounded-full text-[9px] font-bold", step === i + 1 ? "bg-bs-mint text-white" : "bg-[#E1E8E5] text-[#A0AEA9]")}>0{i + 1}</span>
                    <span className={step === i + 1 ? "font-bold text-[#284C45]" : "text-[#A0AEA9]"}>{label}</span>
                    {i < 2 && <span aria-hidden="true" className="ml-1 text-[#B5C0BC]">›</span>}
                </li>
            ))}
        </ol>
    );
}

export const WON = (n: number) => `${n.toLocaleString("ko-KR")}원`;
