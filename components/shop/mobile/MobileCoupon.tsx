"use client";

import { useState } from "react";
import { Download, TicketPercent } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { MobileBar, MobileMain } from "./MobileShell";
import { cn } from "@/lib/utils";

interface Coupon { id: number; badge: string; amount: number; title: string; condition: string; until: string }

// 쿠폰 목업 데이터 (PC 쿠폰 화면과 같은 값)
const COUPONS: Coupon[] = [
    { id: 1, badge: "WELCOME", amount: 3000, title: "첫 만남 웰컴 쿠폰", condition: "10,000원 이상 구매 시", until: "2026.11.29" },
    { id: 2, badge: "MOM CARE", amount: 4000, title: "엄마 케어 준비 쿠폰", condition: "50,000원 이상 구매 시", until: "2026.11.29" },
    { id: 3, badge: "SLEEP", amount: 5000, title: "수면·침구 포근 쿠폰", condition: "70,000원 이상 구매 시", until: "2026.12.31" },
    { id: 4, badge: "OUTING", amount: 2000, title: "외출·놀이 준비 쿠폰", condition: "30,000원 이상 구매 시", until: "2026.12.31" },
    { id: 5, badge: "GIFT", amount: 6000, title: "선물 세트 마음 쿠폰", condition: "80,000원 이상 구매 시", until: "2026.12.31" },
];
const PAGE = 2;

// 쿠폰 (mobile/coupon.png 시안)
export default function MobileCoupon() {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [tab, setTab] = useState<"get" | "mine">("get");
    const owned = useBabyshopStore((s) => s.ownedCoupons);
    const addCoupons = useBabyshopStore((s) => s.addCoupons);
    const [count, setCount] = useState(PAGE);

    const download = (c: Coupon) => {
        if (owned.includes(c.id)) return;
        addCoupons([c.id]);
        showToast(`${c.title}을 받았어요.`);
    };
    const downloadAll = () => {
        const rest = COUPONS.filter((c) => !owned.includes(c.id));
        if (rest.length === 0) { showToast("이미 모든 쿠폰을 받았어요."); return; }
        addCoupons(rest.map((c) => c.id));
        showToast(`쿠폰 ${rest.length}장을 모두 받았어요.`);
    };

    const list = tab === "get" ? COUPONS : COUPONS.filter((c) => owned.includes(c.id));
    const visible = tab === "get" ? list.slice(0, count) : list;

    return (
        <MobileMain>
            <MobileBar title="쿠폰" />
            <div role="tablist" className="mx-5 mt-2 grid grid-cols-2 border-b border-[#E6E9E8]">
                {([["get", "쿠폰받기", COUPONS.length], ["mine", "내 쿠폰", owned.length]] as const).map(([key, label, n]) => (
                    <button key={key} role="tab" aria-selected={tab === key} type="button" onClick={() => setTab(key)}
                        className={cn("-mb-px border-b-[3px] py-4 text-[15px] transition", tab === key ? "border-bs-mint font-bold text-[#284C45]" : "border-transparent text-[#82958E]")}>
                        {label} <span className={cn("ml-2", tab === key && "text-bs-mint")}>{n}</span>
                    </button>
                ))}
            </div>

            <div className="mx-5 mt-5 flex items-center gap-4 rounded-2xl bg-[#E6F8F5] px-5 py-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#CDEFE8]"><TicketPercent className="size-6 text-bs-mint" /></span>
                <div>
                    <p className="text-[14px] font-bold">받아두면 더 기분 좋은 준비</p>
                    <p className="mt-1 text-[11px] text-[#82958E]">사용 가능한 혜택을 확인해 보세요.</p>
                </div>
            </div>

            <section className="mt-6 bg-[#F4F7F5] px-5 pb-8 pt-5">
                <div className="flex items-center justify-between">
                    <p className="text-[11px] text-[#82958E]">전체 {list.length}개</p>
                    <button type="button" onClick={downloadAll} className="rounded-full border border-[#E2E8E5] bg-white px-4 py-2 text-[11px] font-bold">모든 쿠폰 받기 ↓</button>
                </div>
                {visible.length === 0 ? (
                    <p className="py-16 text-center text-[13px] text-[#82958E]">{tab === "mine" ? "아직 받은 쿠폰이 없어요. 쿠폰받기에서 담아 보세요." : "받을 수 있는 쿠폰이 없어요."}</p>
                ) : (
                    <div className="mt-4 space-y-4">
                        {visible.map((c) => {
                            const done = owned.includes(c.id);
                            return (
                                <article key={c.id} className="overflow-hidden rounded-[20px] border border-[#E6ECE9] bg-white px-8 pb-5 pt-6">
                                    <span className="inline-block rounded-md bg-[#E6F8F5] px-2.5 py-1 text-[10px] font-bold text-bs-mint">{c.badge}</span>
                                    <p className="mt-4 text-[34px] font-bold leading-none text-bs-mint">{c.amount.toLocaleString("ko-KR")}원</p>
                                    <p className="mt-4 text-[15px] font-bold">{c.title}</p>
                                    <p className="mt-2 text-[12px] text-[#82958E]">{c.condition}</p>
                                    <div className="relative mt-5 flex items-center justify-between border-t border-dashed border-[#D8E0DD] pt-4">
                                        <span className="absolute -left-10.5 -top-2 size-4 rounded-full border border-[#E6ECE9] bg-[#F4F7F5]" aria-hidden="true" />
                                        <span className="absolute -right-10.5 -top-2 size-4 rounded-full border border-[#E6ECE9] bg-[#F4F7F5]" aria-hidden="true" />
                                        <span className="text-[11px] text-[#82958E]">{c.until}까지</span>
                                        <button type="button" disabled={done} onClick={() => download(c)} aria-label={`${c.title} 받기`}
                                            className={cn("flex items-center gap-3 text-[12px] font-bold", done ? "text-[#82958E]" : "text-bs-mint")}>
                                            {done ? "받음" : "쿠폰 받기"} <Download className="size-5" />
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
                {tab === "get" && count < list.length && (
                    <button type="button" onClick={() => setCount((n) => n + PAGE)} className="mt-6 h-12 w-full rounded-full border border-[#E2E8E5] bg-white text-[13px] font-bold">쿠폰 더보기 ({Math.min(count, list.length)} / {list.length})</button>
                )}
            </section>

            <section className="mt-8 px-6">
                <h2 className="text-[15px] font-bold">쿠폰 이용 안내</h2>
                <p className="mt-3 text-[11px] leading-6 text-[#82958E]">쿠폰마다 사용 가능한 상품과 조건이 달라요.<br />결제 화면에서 적용 가능한 쿠폰을 확인해 주세요.<br />자세한 내용은 각 쿠폰의 안내를 확인해 주세요.</p>
            </section>
        </MobileMain>
    );
}
