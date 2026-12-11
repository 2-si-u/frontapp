"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { formatPrice, getProduct } from "@/api/shop/shop.data";
import { cartKey } from "@/api/shop/shop.order";
import { HistoryOrder, orderDate, OrderStatus, SAMPLE_ORDERS, toHistory } from "@/api/shop/shop.history";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import { MobileBar, MobileMain } from "./MobileShell";
import { cn } from "@/lib/utils";

const PERIODS = [
    { months: 1, label: "1개월" },
    { months: 3, label: "3개월" },
    { months: 6, label: "6개월" },
    { months: 12, label: "1년" },
];
const STATUS: Record<OrderStatus, string> = { waiting: "입금 대기", preparing: "상품 준비 중", shipping: "배송 중", delivered: "배송 완료", confirmed: "구매 확정" };

const toValue = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const toLabel = (v: string) => v.replaceAll("-", ".");
const range = (months: number, end = new Date()) => {
    const start = new Date(end);
    start.setMonth(start.getMonth() - months);
    return { from: toValue(start), to: toValue(end) };
};
const subscribe = () => () => {};
// 현재 시각은 클라이언트에서만 읽는다 (서버에서는 빈 값이라 렌더 결과가 어긋나지 않는다)
const useToday = () => useSyncExternalStore(subscribe, () => toValue(new Date()), () => "");
const PER_PAGE = 5;

// 주문 내역 (mobile/order-history.png 시안). 조회·구매 확정 규칙은 PC 주문 내역과 같다.
export default function MobileHistory() {
    const showToast = useBabyshopStore((s) => s.showToast);
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const orders = useBabyshopStore((s) => s.orders);
    const confirmed = useBabyshopStore((s) => s.confirmed);
    const [count, setCount] = useState(PER_PAGE);
    const [months, setMonths] = useState<number | null>(3);
    const [draft, setDraft] = useState<{ from: string; to: string } | null>(null);
    const [searched, setSearched] = useState<{ from: string; to: string } | null>(null);

    const today = useToday();
    const initial = today ? range(3, new Date(`${today}T00:00:00`)) : null;
    const { from, to } = draft ?? initial ?? { from: "", to: "" };
    const applied = searched ?? initial;

    const pick = (m: number) => { const r = range(m); setMonths(m); setDraft(r); setSearched(r); setCount(PER_PAGE); };
    const search = () => {
        if (!from || !to) { showToast("조회 기간을 입력해 주세요."); return; }
        if (from > to) { showToast("시작일이 종료일보다 늦을 수 없어요."); return; }
        setSearched({ from, to });
        setCount(PER_PAGE);
    };

    const list = [...orders.map(toHistory), ...SAMPLE_ORDERS]
        .map((h) => (confirmed.includes(h.order.number) ? { ...h, status: "confirmed" as const } : h))
        .filter(({ order }) => applied && orderDate(order.number) >= applied.from && orderDate(order.number) <= applied.to);
    const ready = hydrated && applied !== null;

    return (
        <MobileMain>
            <MobileBar title="주문내역" />
            <section aria-label="조회 기간" className="mx-5 mt-4 rounded-3xl border border-[#BFE9DF] px-4 pb-4 pt-4">
                <div className="grid grid-cols-4 rounded-full bg-[#F1F4F3] p-1">
                    {PERIODS.map((p) => (
                        <button key={p.months} type="button" aria-pressed={months === p.months} onClick={() => pick(p.months)}
                            className={cn("h-9 rounded-full text-[12px] font-bold", months === p.months ? "bg-bs-mint text-white" : "text-[#82958E]")}>{p.label}</button>
                    ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                    {([["시작일", "from", from], ["종료일", "to", to]] as const).map(([label, key, value], i) => (
                        <div key={label} className="flex min-w-0 flex-1 items-center gap-2">
                            {i === 1 && <span className="text-[11px] text-[#82958E]">~</span>}
                            <label className="relative flex h-10 min-w-0 flex-1 items-center justify-between rounded-full bg-[#F1F4F3] pl-4 pr-3 text-[11px] text-[#82958E]">
                                <span className="sr-only">{label}</span>
                                <span aria-hidden="true">{toLabel(value)}</span>
                                <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                                <input type="date" value={value} onChange={(e) => { setDraft({ from, to, [key]: e.target.value }); setMonths(null); }} className="absolute inset-0 cursor-pointer opacity-0" />
                            </label>
                        </div>
                    ))}
                </div>
                <button type="button" onClick={search} className="mt-3 h-11 w-full rounded-full bg-bs-mint text-[14px] font-bold text-white">조회하기</button>
            </section>

            <div className="mt-8 flex items-end justify-between px-6">
                <h2 className="text-[19px] font-bold">전체 주문 <span className="ml-1.5 text-bs-mint">{ready ? list.length : 0}</span></h2>
                <span className="text-[11px] text-[#82958E]">{months ? `최근 ${PERIODS.find((p) => p.months === months)?.label}` : applied && `${toLabel(applied.from)} ~ ${toLabel(applied.to)}`}</span>
            </div>

            {!ready ? <div className="min-h-64" /> : list.length === 0 ? (
                <div className="px-5 py-16 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/images/shop/order-empty.png" alt="" className="mx-auto size-24" />
                    <p className="mt-6 text-[16px] font-bold">선택한 기간에 주문 내역이 없어요</p>
                    <p className="mt-2 text-[12px] leading-5 text-[#82958E]">엄마와 아기를 위한 작은 준비,<br />네스텝에서 차근차근 시작해 보세요.</p>
                    <Link href="/shop" className="mt-7 inline-block rounded-full bg-bs-mint px-10 py-3.5 text-[13px] font-bold text-white">베이비샵 둘러보기</Link>
                </div>
            ) : (
                <>
                    <div className="mt-4 space-y-6 px-5">
                        {list.slice(0, count).map((h) => <OrderItem key={h.order.number} history={h} />)}
                    </div>
                    {count < list.length && <div className="mt-8 px-5"><button type="button" onClick={() => setCount((c) => c + PER_PAGE)} className="flex h-12 w-full items-center justify-center rounded-full border border-[#BFE9DF] text-[14px] font-bold">주문 더 보기 ({count} / {list.length})</button></div>}
                </>
            )}
        </MobileMain>
    );
}

function OrderItem({ history: { order, status, note } }: { history: HistoryOrder }) {
    const { showToast, confirmPurchase } = useBabyshopStore.getState();
    const [open, setOpen] = useState(false);
    const received = status === "delivered" || status === "confirmed";
    const first = order.items[0];
    const btn = "flex h-11 items-center justify-center rounded-full border text-[13px] font-bold";

    return (
        <article className="rounded-3xl border border-[#E1E9E6] px-4 pb-5 pt-4">
            <header className="flex items-center justify-between border-b border-[#E6E9E8] pb-3 text-[12px]">
                <p className="text-[14px] font-bold">{orderDate(order.number).replaceAll("-", ".")}</p>
                <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="text-[#82958E]">{open ? "주문 상세 닫기" : "주문 상세"}</button>
            </header>
            {open && (
                <dl className="grid grid-cols-[5rem_1fr] gap-y-2 border-b border-[#E6E9E8] py-4 text-[12px] leading-5">
                    <dt className="text-[#82958E]">주문번호</dt><dd>{order.number}</dd>
                    <dt className="text-[#82958E]">받는 분</dt><dd>{order.shipping.name} · {order.shipping.phone}</dd>
                    <dt className="text-[#82958E]">배송지</dt><dd>{order.shipping.address}</dd>
                    <dt className="text-[#82958E]">배송 요청</dt><dd>{order.shipping.request || "없음"}</dd>
                    <dt className="text-[#82958E]">결제 방법</dt><dd>{order.payment}</dd>
                </dl>
            )}
            <p className="mt-4 text-[15px] font-bold text-bs-mint">{STATUS[status]}</p>
            <p className="mt-1 text-[11px] text-[#82958E]">{note}</p>
            <ul className="mt-3 space-y-3">
                {order.items.map((item) => {
                    const p = getProduct(item.productId);
                    if (!p) return null;
                    return (
                        <li key={cartKey(item)} className="flex items-center gap-4">
                            <Link href={`/shop/${p.id}`} className="shrink-0"><ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="sm" className="size-16 rounded-xl" /></Link>
                            <div className="min-w-0">
                                <p className="truncate text-[14px] font-bold">{p.name}</p>
                                <p className="mt-1 text-[11px] text-[#82958E]">{item.option} · {item.quantity}개</p>
                                <p className="mt-1 text-[13px] font-bold">{formatPrice(p.price * item.quantity)}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
                {received ? (
                    <>
                        <Link href={`/shop/review?productId=${first.productId}&order=${order.number}`} className={cn(btn, "border-bs-mint bg-bs-mint text-white")}>리뷰 작성</Link>
                        <Link href={`/shop/${first.productId}#sec-exchange`} className={cn(btn, "border-[#E1E9E6]")}>교환·반품</Link>
                    </>
                ) : (
                    <>
                        <button type="button" onClick={() => showToast(status === "shipping" ? "예시 주문이라 운송장 정보가 없어요." : "출고 후에 배송을 조회할 수 있어요.")} className={cn(btn, "border-bs-mint bg-bs-mint text-white")}>배송 조회</button>
                        <Link href={`/shop/inquiry?productId=${first.productId}`} className={cn(btn, "border-[#E1E9E6]")}>상품 문의</Link>
                    </>
                )}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#E6E9E8] pt-4">
                <span className="text-[12px] text-[#82958E]">총 결제 금액</span>
                <b className="text-[18px]">{formatPrice(order.total)}</b>
            </div>
            {received && (
                <button type="button" disabled={status === "confirmed"} onClick={() => confirmPurchase(order.number)} className={cn(btn, "mt-3 w-full border-[#E1E9E6] disabled:opacity-50")}>{status === "confirmed" ? "확정 완료" : "구매 확정"}</button>
            )}
        </article>
    );
}
