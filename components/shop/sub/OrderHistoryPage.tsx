"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, Clover } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { orderDate, SAMPLE_ORDERS, toHistory } from "@/api/shop/shop.history";
import { BrandBanner } from "../order/OrderShell";
import OrderCard from "./OrderCard";
import { cn } from "@/lib/utils";
import { formatFullDate } from "@/lib/format";
import YellowBanner from "../YellowBanner";

const PERIODS = [
    { months: 1, label: "1개월" },
    { months: 3, label: "3개월" },
    { months: 6, label: "6개월" },
    { months: 12, label: "1년" },
];

// 로컬 날짜를 YYYY-MM-DD 로 (입력 value 용)
const toValue = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const toLabel = (v: string) => formatFullDate(v);
const range = (months: number, end = new Date()) => {
    const start = new Date(end);
    start.setMonth(start.getMonth() - months);
    return { from: toValue(start), to: toValue(end) };
};
const PER_PAGE = 5;
const subscribe = () => () => {};
// 현재 시각은 클라이언트에서만 읽는다 (서버에서는 빈 값이라 렌더 결과가 어긋나지 않는다)
const useToday = () => useSyncExternalStore(subscribe, () => toValue(new Date()), () => "");

export default function OrderHistoryPage() {
    const showToast = useBabyshopStore((s) => s.showToast);
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const orders = useBabyshopStore((s) => s.orders);
    const confirmed = useBabyshopStore((s) => s.confirmed);
    const [page, setPage] = useState(1);
    const [months, setMonths] = useState<number | null>(3);
    // null 이면 아직 직접 고르지 않은 상태 → 최근 3개월을 보여준다.
    const [draft, setDraft] = useState<{ from: string; to: string } | null>(null);
    const [searched, setSearched] = useState<{ from: string; to: string } | null>(null);

    const today = useToday();
    const initial = today ? range(3, new Date(`${today}T00:00:00`)) : null;
    const { from, to } = draft ?? initial ?? { from: "", to: "" };
    const applied = searched ?? initial;

    const pick = (m: number) => {
        const r = range(m);
        setMonths(m);
        setDraft(r);
        setSearched(r);
        setPage(1);
    };

    const search = () => {
        if (!from || !to) { showToast("조회 기간을 입력해 주세요."); return; }
        if (from > to) { showToast("시작일이 종료일보다 늦을 수 없어요."); return; }
        setSearched({ from, to });
        setPage(1);
    };

    const periodText = months ? PERIODS.find((p) => p.months === months)?.label : "직접 입력";

    const list = [...orders.map(toHistory), ...SAMPLE_ORDERS]
        .map((h) => (confirmed.includes(h.order.number) ? { ...h, status: "confirmed" as const } : h))
        .filter(({ order }) => applied && orderDate(order.number) >= applied.from && orderDate(order.number) <= applied.to);
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    const items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    const ready = hydrated && applied !== null;

    return (
        <main className="mx-auto w-full max-w-desktop-n pb-28 pt-[26px]">
            <h1 className="text-[48px] leading-[1.4] font-extrabold tracking-tight text-[#284C45]">주문 내역</h1>
            <p className="mt-3 text-[20px] text-[#82958E]">소중한 준비의 시작부터 도착까지 확인해요.</p>

            <section aria-label="조회 기간" className="mt-12 flex min-h-32.5 flex-wrap items-center gap-y-4 rounded-3xl bg-[#E6F8F5] py-9 pl-11.75 pr-7">
                <span className="w-24.75 self-start pt-2 text-[20px] font-bold text-[#284C45]">조회 기간</span>
                <div className="flex gap-2.5 self-start">
                    {PERIODS.map((p) => (
                        <button key={p.months} type="button" aria-pressed={months === p.months} onClick={() => pick(p.months)}
                            className={cn("h-10.5 w-20.5 rounded-full border text-[20px] font-bold transition", months === p.months ? "border-bs-mint bg-bs-mint text-white" : "border-black/5 bg-white text-bs-sub hover:text-[#284C45]")}>{p.label}</button>
                    ))}
                </div>
                <div className="ml-auto flex items-center self-start">
                    {([["시작일", "from", from], ["종료일", "to", to]] as const).map(([label, key, value], i) => (
                        <div key={label} className="flex items-center">
                            {i === 1 && <span className="w-8.5 text-center text-bs-sub">~</span>}
                            <label className="relative flex h-11 w-60 items-center justify-between whitespace-nowrap rounded-xl border border-black/5 bg-white pl-4.5 pr-3 text-[20px] text-[#284C45] focus-within:border-bs-mint">
                                <span className="sr-only">{label}</span>
                                <span aria-hidden="true">{toLabel(value)}</span>
                                <input type="date" value={value} onClick={(e) => e.currentTarget.showPicker?.()} onChange={(e) => { setDraft({ from, to, [key]: e.target.value }); setMonths(null); }}
                                    className="absolute inset-0 cursor-pointer opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full" />
                                <CalendarDays className="size-4.5 shrink-0 text-bs-sub" aria-hidden="true" />
                            </label>
                        </div>
                    ))}
                    <button type="button" onClick={search} className="ml-9 h-11 w-44 rounded-full bg-bs-mint text-[20px] font-bold text-white transition hover:brightness-95">조회하기</button>
                </div>
            </section>

            <div className="mt-12 flex items-end justify-between border-b border-black/10 pb-4">
                <h2 className="text-[22px] font-bold text-[#284C45]">전체 주문 <span className="ml-7 text-bs-mint">{ready ? list.length : 0}</span></h2>
                <span className="text-[20px] text-bs-sub">{months ? `최근 ${periodText}` : applied && `${toLabel(applied.from)} ~ ${toLabel(applied.to)}`}</span>
            </div>

            {!ready ? (
                <div className="min-h-96" />
            ) : list.length === 0 ? (
                <div className="py-16 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/images/shop/order-empty.png" alt="" className="mx-auto size-29" />
                    <p className="mt-8 text-xl font-bold text-[#284C45]">선택한 기간에 주문 내역이 없어요</p>
                    <p className="mt-3 text-[20px] leading-relaxed text-bs-sub">엄마와 아기를 위한 작은 준비,<br />네스텝에서 차근차근 시작해 보세요.</p>
                    <Link href="/shop" className="mt-10 inline-block rounded-full bg-bs-mint px-16 py-4 text-[20px] font-bold text-white transition hover:brightness-95">베이비샵 둘러보기</Link>
                </div>
            ) : (
                <>
                    <div className="mt-9 space-y-8">
                        {items.map((h) => <OrderCard key={h.order.number} history={h} />)}
                    </div>
                    <nav aria-label="주문 내역 페이지" className="mt-12 flex items-center justify-center gap-1 text-[20px] text-bs-sub">
                        <button type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => setPage(page - 1)} className="flex size-8 items-center justify-center disabled:opacity-50"><ChevronLeft className="size-4" /></button>
                        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                            <button key={n} type="button" aria-current={page === n ? "page" : undefined} onClick={() => setPage(n)}
                                className={cn("size-8 rounded-full", page === n && pages > 1 && "bg-bs-mint font-bold text-white")}>{n}</button>
                        ))}
                    </nav>
                </>
            )}

            <YellowBanner className="mt-18 flex h-31.75 items-center gap-10.5 pl-13 pr-10.5">
                <Clover className="size-5 shrink-0 text-[#B8A23A]" aria-hidden="true" />
                <div className="flex-1">
                    <p className="text-[22px] font-bold text-[#284C45]">엄마와 아기의 일상에 작은 혜택</p>
                    <p className="mt-1.5 text-[20px] text-[#A69D57]">베이비샵의 다양한 혜택을 확인해 보세요.</p>
                </div>
                <Link href="/shop/coupon" className="flex h-11 w-51 items-center justify-center rounded-full bg-white text-[20px] font-bold text-[#284C45] transition hover:bg-bs-mint hover:text-white">혜택 확인하기</Link>
            </YellowBanner>
            <BrandBanner large className="mt-13.5 h-[99px] px-12.75" />
        </main>
    );
}
