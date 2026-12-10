"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice, getProduct } from "@/api/shop/shop.data";
import { summarize } from "@/api/shop/shop.order";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useShippingStore from "@/stores/shop/useShippingStore";

// 결제 페이지 (PC·좁은 화면 공용). 테스트용이라 실제 결제사와는 연결되어 있지 않다.
export default function PaymentPage() {
    const router = useRouter();
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const items = useBabyshopStore((s) => s.checkout);
    const couponKey = useBabyshopStore((s) => s.couponKey);
    const pending = useBabyshopStore((s) => s.pendingPayment);
    const completeOrder = useBabyshopStore((s) => s.completeOrder);
    const saveShipping = useShippingStore((s) => s.saveShipping);
    const [paying, setPaying] = useState(false);
    const [done, setDone] = useState(false);
    const sum = summarize(items, couponKey);

    // 화면을 벗어난 뒤에도 상태가 보존되므로 다음 결제를 위해 되돌린다.
    useEffect(() => () => { setPaying(false); setDone(false); }, []);

    // PC 와 좁은 화면이 함께 그려지므로, 버튼을 누른 쪽에서만 타이머가 돈다.
    useEffect(() => {
        if (!paying || !pending) return;
        const timer = setTimeout(() => {
            const now = new Date();
            const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
            const { total, point } = summarize(items, couponKey);
            setDone(true);
            saveShipping(pending.shipping);
            completeOrder({
                number: `${date}-${String(now.getTime()).slice(-6)}`,
                items, shipping: pending.shipping, total, point,
                payment: pending.method + (pending.deposit ? " (입금 대기)" : ""),
            });
            router.replace("/shop/order-complete");
        }, 1200);
        return () => clearTimeout(timer);
    }, [paying, pending, items, couponKey, completeOrder, saveShipping, router]);

    if (!hydrated || done) return <div className="min-h-96" />;

    if (!pending || items.length === 0) {
        return (
            <div className="px-5 py-24 text-center">
                <p className="text-[18px] font-bold text-[#284C45]">결제할 주문이 없어요</p>
                <Link href="/shop/cart" className="mt-8 inline-block rounded-full bg-bs-mint px-10 py-3.5 text-[15px] font-bold text-white">장바구니로 가기</Link>
            </div>
        );
    }

    const first = getProduct(items[0].productId)?.name ?? "상품";
    const rows = [
        ["주문 상품", items.length > 1 ? `${first} 외 ${items.length - 1}건` : first],
        ["받는 분", pending.shipping.name],
        ["배송지", pending.shipping.address],
        ["결제 수단", pending.method],
    ];

    return (
        <div className="mx-auto w-full max-w-[600px] px-5 pt-8 text-[#284C45]">
            <div className="rounded-3xl border border-black/8 px-6 py-7">
                <h2 className="text-[20px] font-bold">결제하기</h2>
                <dl className="mt-6 space-y-4 text-[15px]">
                    {rows.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-6"><dt className="shrink-0 text-[#82958E]">{label}</dt><dd className="text-right font-bold break-words">{value}</dd></div>
                    ))}
                </dl>
                <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-5">
                    <span className="text-[15px] font-bold">총 결제 금액</span>
                    <span className="text-[28px] font-bold text-bs-mint">{formatPrice(sum.total)}</span>
                </div>
            </div>
            <p className="mt-4 text-center text-[13px] text-[#82958E]">테스트 결제예요. 실제로 결제되지 않아요.</p>
            <div className="mt-6 flex gap-3">
                <button type="button" disabled={paying} onClick={() => router.back()} className="h-[52px] flex-1 rounded-full border border-black/10 text-[15px] font-bold disabled:opacity-40">취소</button>
                <button type="button" disabled={paying} onClick={() => setPaying(true)} className="h-[52px] flex-[1.6] rounded-full bg-bs-mint text-[17px] font-bold text-white disabled:opacity-60">
                    {paying ? "처리 중..." : pending.deposit ? "입금 신청하기" : `${formatPrice(sum.total)} 결제하기`}
                </button>
            </div>
        </div>
    );
}
