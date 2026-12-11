"use client";

import Link from "next/link";
import { formatPrice, getProduct } from "@/api/shop/shop.data";
import { cartKey } from "@/api/shop/shop.order";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import CompleteIllust from "../order/CompleteIllust";
import ProductThumb from "../ProductThumb";
import { MobileBar, MobileMain, StepBar } from "./MobileShell";

// 주문 완료 (mobile/order.png 시안)
export default function MobileOrderComplete() {
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const order = useBabyshopStore((s) => s.order);

    const head = (
        <div className="px-5 pt-6">
            <h2 className="text-[26px] font-bold">주문 완료</h2>
            <p className="mt-2 text-[12px] text-[#82958E]">소중한 첫 준비를 네스텝과 함께해 주셔서 감사해요.</p>
            <div className="mt-5"><StepBar step={3} /></div>
        </div>
    );

    if (!hydrated) return <MobileMain><MobileBar title="주문 완료" />{head}<div className="min-h-64" /></MobileMain>;
    if (!order) {
        return (
            <MobileMain>
                <MobileBar title="주문 완료" />
                <div className="px-5 py-24 text-center">
                    <p className="text-[18px] font-bold">완료된 주문이 없어요</p>
                    <Link href="/shop" className="mt-8 inline-block rounded-full bg-bs-mint px-10 py-3.5 text-[13px] font-bold text-white">베이비샵 둘러보기</Link>
                </div>
            </MobileMain>
        );
    }

    return (
        <MobileMain>
            <MobileBar title="주문 완료" />
            {head}
            <div className="px-5 pt-9 text-center">
                <CompleteIllust />
                <p className="mt-6 text-[22px] font-bold">주문이 완료되었어요</p>
                <p className="mt-3 text-[12px] leading-5 text-[#82958E]">엄마와 아기에게 닿을 설렘을<br />정성껏 준비해서 보내드릴게요.</p>
                <div className="mt-8 rounded-2xl bg-[#EAF7F3] py-5">
                    <p className="text-[11px] text-[#82958E]">주문번호</p>
                    <p className="mt-2 text-[18px] font-bold">{order.number}</p>
                </div>
            </div>

            <section className="mt-9 px-5">
                <div className="flex items-end justify-between"><h2 className="text-[18px] font-bold">주문 상품</h2><span className="text-[11px] text-[#82958E]">총 {order.items.length}개</span></div>
                <ul className="mt-4 divide-y divide-[#E6E9E8] rounded-3xl border border-[#E1E9E6] px-4">
                    {order.items.map((item) => {
                        const p = getProduct(item.productId);
                        if (!p) return null;
                        return (
                            <li key={cartKey(item)} className="flex items-center gap-4 py-4">
                                <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="sm" className="size-[70px] shrink-0 rounded-2xl" />
                                <div className="min-w-0 flex-1">
                                    <p className="text-[10px] font-bold text-bs-mint">{p.label ?? p.brand}</p>
                                    <p className="mt-1 truncate text-[14px] font-bold">{p.name}</p>
                                    <p className="mt-1 text-[11px] text-[#82958E]">{item.option} · {item.quantity}개</p>
                                    <p className="mt-1.5 text-[15px] font-bold">{formatPrice(p.price * item.quantity)}</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section className="mt-9 px-5">
                <h2 className="text-[18px] font-bold">결제 · 배송 정보</h2>
                <div className="mt-4 rounded-3xl border border-[#E1E9E6] px-5 py-5">
                    <div className="flex items-center justify-between"><span className="text-[13px] font-bold">총 결제 금액</span><span className="text-[24px] font-bold text-bs-mint">{formatPrice(order.total)}</span></div>
                    <p className="mt-2 text-[12px] text-[#82958E]">{order.payment}</p>
                    <p className="mt-3 rounded-xl bg-[#EAF7F3] py-2.5 text-center text-[11px] text-bs-mint">배송 완료 후 {order.point.toLocaleString("ko-KR")}P 적립 예정</p>
                    <div className="mt-5 border-t border-[#E6E9E8] pt-4 text-[12px]">
                        <p className="text-[14px] font-bold">{order.shipping.name}</p>
                        <p className="mt-2 text-[#82958E]">{order.shipping.phone}</p>
                        <p className="mt-2 leading-5">{order.shipping.address}</p>
                        <p className="mt-3 text-[11px] text-[#82958E]">배송 요청 · {order.shipping.request || "없음"}</p>
                    </div>
                </div>
            </section>

            <div className="mt-8 space-y-3 px-5">
                <Link href="/shop/order-history" className="flex h-[52px] items-center justify-center rounded-full bg-bs-mint text-[15px] font-bold text-white">주문 내역 확인하기</Link>
                <Link href="/shop" className="flex h-[52px] items-center justify-center rounded-full border border-bs-mint text-[15px] font-bold text-bs-mint">쇼핑 계속하기</Link>
            </div>
        </MobileMain>
    );
}
