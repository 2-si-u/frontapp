"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice, getProduct } from "@/api/shop/shop.data";
import { cartKey } from "@/api/shop/shop.order";
import { HistoryOrder, orderDate, OrderStatus } from "@/api/shop/shop.history";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import { cn } from "@/lib/utils";
import { formatFullDate } from "@/lib/format";

const STATUS: Record<OrderStatus, string> = {
    waiting: "입금 대기",
    preparing: "상품 준비 중",
    shipping: "배송 중",
    delivered: "배송 완료",
    confirmed: "구매 확정",
};

const button = "flex h-11 w-40 items-center rounded-xl border px-4.5 text-[20px] font-bold transition";
const primary = cn(button, "border-bs-mint bg-bs-mint text-white hover:brightness-95");
const secondary = cn(button, "border-black/8 text-[#284C45] hover:border-bs-mint");

export default function OrderCard({ history: { order, status, note } }: { history: HistoryOrder }) {
    const { showToast, confirmPurchase } = useBabyshopStore.getState();
    const [open, setOpen] = useState(false);
    const productPath = `/shop/${order.items[0].productId}`;
    const received = status === "delivered" || status === "confirmed";

    return (
        <article className="overflow-hidden rounded-3xl border border-black/8 text-[#284C45]">
            <header className="flex h-17 items-center rounded-3xl bg-[#E6F8F5] pl-6 pr-17.5">
                <p className="w-41.5 text-[19px] font-bold">{formatFullDate(orderDate(order.number))}</p>
                <p className="flex-1 text-[20px] text-bs-sub">주문번호 {order.number}</p>
                <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="text-[20px] font-bold hover:text-bs-mint">{open ? "주문 상세 닫기" : "주문 상세 보기"}</button>
            </header>

            {open && (
                <dl className="mx-6 grid grid-cols-[7rem_1fr] gap-y-2.5 border-b border-black/10 py-6 text-[20px]">
                    <dt className="text-bs-sub">받는 분</dt><dd>{order.shipping.name} · {order.shipping.phone}</dd>
                    <dt className="text-bs-sub">배송지</dt><dd>{order.shipping.address}</dd>
                    <dt className="text-bs-sub">배송 요청</dt><dd>{order.shipping.request || "없음"}</dd>
                    <dt className="text-bs-sub">결제 방법</dt><dd>{order.payment}</dd>
                    <dt className="text-bs-sub">적립 예정</dt><dd>{order.point.toLocaleString("ko-KR")}P</dd>
                </dl>
            )}

            <div className="mx-6 flex border-b border-black/10">
                <ul className="min-w-0 flex-1 divide-y divide-black/8">
                    {order.items.map((item) => {
                        const p = getProduct(item.productId);
                        if (!p) return null;
                        return (
                            <li key={cartKey(item)} className="flex items-center gap-7 pb-8.5 pt-7">
                                <Link href={`/shop/${p.id}`} className="shrink-0">
                                    <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} className="size-26 rounded-2xl" />
                                </Link>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-xl font-bold">{p.name}</p>
                                    <p className="mt-3 text-[20px] leading-7 text-bs-sub">{item.option}<br />{item.quantity}개</p>
                                </div>
                                <p className="mr-21 text-xl font-bold">{formatPrice(p.price * item.quantity)}</p>
                            </li>
                        );
                    })}
                </ul>
                <div className="-mb-[7px] mt-5.5 flex w-99 shrink-0 justify-between border-l border-black/8 pb-[7px] pl-8 pr-[5px] pt-[5px]">
                    <div className="pt-5.25">
                        <p className="text-[19px] font-bold text-bs-mint">{STATUS[status]}</p>
                        <p className="mt-2 text-[20px] text-bs-sub">{note}</p>
                    </div>
                    <div className="space-y-3">
                        {received ? (
                            <>
                                <Link href={`/shop/review?productId=${order.items[0].productId}&order=${order.number}`} className={primary}>리뷰 작성</Link>
                                <Link href={`${productPath}#sec-exchange`} className={secondary}>교환·반품 신청</Link>
                            </>
                        ) : (
                            <>
                                <button type="button" onClick={() => showToast(status === "shipping" ? "예시 주문이라 운송장 정보가 없어요." : "출고 후에 배송을 조회할 수 있어요.")} className={primary}>배송 조회</button>
                                <Link href={`/shop/inquiry?productId=${order.items[0].productId}`} className={secondary}>상품 문의</Link>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <footer className="flex h-31.5 items-center pl-10.5 pr-7">
                <span className="w-31.5 text-[20px] text-bs-sub">총 결제 금액</span>
                <b className="flex-1 text-[22px]">{formatPrice(order.total)}</b>
                {received && (
                    <button type="button" disabled={status === "confirmed"} onClick={() => confirmPurchase(order.number)}
                        className={cn(secondary, "mt-4 disabled:cursor-default disabled:opacity-50 disabled:hover:border-black/8")}>{status === "confirmed" ? "확정 완료" : "구매 확정"}</button>
                )}
            </footer>
        </article>
    );
}
