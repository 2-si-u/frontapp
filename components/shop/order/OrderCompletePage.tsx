"use client";

import Link from "next/link";
import { Gift } from "lucide-react";
import { formatPrice } from "@/api/shop/shop.data";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import OrderShell, { BrandBanner } from "./OrderShell";
import OrderItems from "./OrderItems";
import CompleteIllust from "./CompleteIllust";
import YellowBanner from "../YellowBanner";

export default function OrderCompletePage() {
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const order = useBabyshopStore((s) => s.order);

    if (!hydrated) return <OrderShell step={3}><div className="min-h-96" /></OrderShell>;

    if (!order) {
        return (
            <OrderShell step={3}>
                <div className="py-24 text-center">
                    <p className="text-xl font-bold text-[#284C45]">완료된 주문이 없어요</p>
                    <Link href="/shop" className="mt-8 inline-block rounded-full bg-bs-mint px-14 py-4 text-[20px] font-bold text-white">베이비샵 둘러보기</Link>
                </div>
            </OrderShell>
        );
    }

    return (
        <OrderShell step={3} desc="소중한 첫 준비를 네스텝과 함께해 주셔서 감사해요.">
            <div className="py-12 text-center">
                <CompleteIllust />
                <p className="mt-8 text-[31px] font-bold leading-10 text-[#284C45]">주문이 완료되었어요</p>
                <p className="mt-5 text-[20px] leading-7 text-bs-sub">엄마와 아기에게 닿을 설렘을 정성껏 준비해서 보내드릴게요.</p>
                <p className="mx-auto mt-12.5 flex h-15 w-[443px] items-center justify-between rounded-xl bg-[#E9F7F2] pl-7 pr-5.5">
                    <span className="text-[20px] text-bs-sub">주문번호</span>
                    <b className="text-[20px] text-[#284C45]">{order.number}</b>
                </p>
            </div>

            <div className="mt-8 flex items-stretch gap-10">
                <section className="min-w-0 flex-1">
                    <div className="mb-6 flex items-end justify-between"><h2 className="text-xl font-bold text-[#284C45]">주문 상품</h2><span className="text-[20px] text-bs-sub">총 {order.items.length}개</span></div>
                    <OrderItems items={order.items} large tall />
                </section>
                <section className="flex w-112 shrink-0 flex-col">
                    <h2 className="mb-6 text-xl font-bold text-[#284C45]">결제 · 배송 정보</h2>
                    <div className="flex-1 rounded-3xl border border-black/8 px-6 pb-7 pt-5.5 text-[#284C45]">
                        <div className="flex items-center justify-between px-2"><span className="text-[20px] font-bold">총 결제 금액</span><span className="text-[28px] font-bold leading-9 text-bs-mint">{formatPrice(order.total)}</span></div>
                        <p className="mt-4 px-2 text-[20px] text-bs-sub">{order.payment}</p>
                        <p className="mt-4.5 rounded-xl bg-[#E9F7F2] py-2.5 text-center text-[20px] text-bs-mint">배송 완료 후 {order.point.toLocaleString("ko-KR")}P 적립 예정</p>
                        <div className="mt-6.5 border-y border-black/10 px-2 pb-9 pt-6">
                            <p className="text-[20px] font-bold">{order.shipping.name}</p>
                            <p className="mt-3.5 text-[20px] text-bs-sub">{order.shipping.phone}</p>
                            <p className="mt-4 text-[20px] leading-[26px]">
                                {order.shipping.address.split(" · ").map((line) => <span key={line} className="block">{line}</span>)}
                            </p>
                        </div>
                        <p className="mt-5 px-2 text-[20px] text-bs-sub">배송 요청 · {order.shipping.request || "없음"}</p>
                    </div>
                </section>
            </div>

            <YellowBanner className="mt-18 flex h-28 items-center gap-6 pl-19">
                <Gift className="size-9 shrink-0 text-[#B8A23A]" strokeWidth={1.5} aria-hidden="true" />
                <div>
                    <p className="text-[20px] font-bold text-[#284C45]">설레는 준비, 끝까지 함께할게요</p>
                    <p className="mt-2.5 text-[20px] text-[#A69D57]">주문과 배송 상황은 주문 내역에서 확인할 수 있어요.</p>
                </div>
            </YellowBanner>
            <BrandBanner large className="mt-13 h-[101px] px-12" />
            <div className="mt-13 flex justify-center gap-5">
                <Link href="/shop/order-history" className="flex h-14.5 w-[310px] items-center justify-center rounded-full border border-bs-mint bg-bs-mint text-[20px] font-bold text-white">주문 내역 확인하기</Link>
                <Link href="/shop" className="flex h-14.5 w-[310px] items-center justify-center rounded-full border border-bs-mint text-[20px] font-bold text-bs-mint">쇼핑 계속하기</Link>
            </div>
        </OrderShell>
    );
}
