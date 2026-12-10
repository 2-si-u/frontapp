"use client";

import { useState } from "react";
import { Download, TicketPercent } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import SubPageShell from "./SubPageShell";
import { cn } from "@/lib/utils";

interface Coupon { id: number; badge: string; amount: number; title: string; condition: string; until: string }

// 쿠폰 목업 데이터 (1~2번은 시안, 3~5번은 같은 형식의 샘플)
const COUPONS: Coupon[] = [
    { id: 1, badge: "WELCOME", amount: 3000, title: "첫 만남 웰컴 쿠폰", condition: "10,000원 이상 구매 시", until: "2026년 11월 29일" },
    { id: 2, badge: "MOM CARE", amount: 4000, title: "엄마 케어 준비 쿠폰", condition: "50,000원 이상 구매 시", until: "2026년 11월 29일" },
    { id: 3, badge: "SLEEP", amount: 5000, title: "수면·침구 포근 쿠폰", condition: "70,000원 이상 구매 시", until: "2026년 12월 31일" },
    { id: 4, badge: "OUTING", amount: 2000, title: "외출·놀이 준비 쿠폰", condition: "30,000원 이상 구매 시", until: "2026년 12월 31일" },
    { id: 5, badge: "GIFT", amount: 6000, title: "선물 세트 마음 쿠폰", condition: "80,000원 이상 구매 시", until: "2026년 12월 31일" },
];
const PAGE = 2;

export default function CouponPage() {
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
        <SubPageShell title="쿠폰" desc="엄마와 아기를 위한 준비에 혜택을 더해요." brandBanner>
            <div role="tablist" className="flex gap-12.5 border-b border-black/10">
                {([["get", "쿠폰받기", COUPONS.length], ["mine", "내 쿠폰", owned.length]] as const).map(([key, label, n]) => (
                    <button key={key} role="tab" aria-selected={tab === key} type="button" onClick={() => setTab(key)}
                        className={cn("-mb-px w-47.5 border-b-[3px] pb-5 text-left text-[20px] transition", tab === key ? "border-bs-mint font-bold text-[#284C45]" : "border-transparent text-bs-sub")}>
                        {label} <span className={cn("ml-12", tab === key && "text-bs-mint")}>{n}</span>
                    </button>
                ))}
            </div>

            <div className="mt-10 flex items-center gap-4 rounded-3xl bg-[#F3F7F6] px-8 py-6">
                <TicketPercent className="size-7 shrink-0 text-bs-mint" />
                <div>
                    <p className="text-[20px] font-bold text-[#284C45]">받아두면 더 기분 좋은 준비</p>
                    <p className="mt-1 text-[20px] text-bs-sub">사용 가능한 혜택을 확인해 보세요.</p>
                </div>
            </div>

            <section className="relative mt-12 rounded-3xl bg-[#F5F8F7] px-2.5 pb-15.5 pt-2">
                <div className="absolute -top-5 right-8">
                    <button type="button" onClick={downloadAll} className="rounded-full border border-black/5 bg-white px-8 py-3 text-[20px] font-bold text-[#284C45] shadow-sm transition hover:border-bs-mint hover:text-bs-mint">모든 쿠폰 받기 ↓</button>
                </div>
                <p className="pl-9.25 text-[20px] text-bs-sub">전체 {list.length}개</p>

                {visible.length === 0 ? (
                    <p className="py-20 text-center text-[20px] text-bs-sub">{tab === "mine" ? "아직 받은 쿠폰이 없어요. 쿠폰받기에서 담아 보세요." : "받을 수 있는 쿠폰이 없어요."}</p>
                ) : (
                    <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2">
                        {visible.map((c) => {
                            const done = owned.includes(c.id);
                            return (
                                <article key={c.id} className="relative rounded-3xl border border-black/5 bg-white px-13 pb-6 pt-8">
                                    <span className="inline-block rounded-md bg-bs-mint-soft/70 px-3.5 py-1.5 text-[20px] font-bold text-bs-mint">{c.badge}</span>
                                    <p className="mt-6 text-[40px] font-bold leading-none text-bs-mint">{c.amount.toLocaleString("ko-KR")}원</p>
                                    <p className="mt-5 text-[20px] font-bold text-[#284C45]">{c.title}</p>
                                    <p className="mt-4 text-[20px] text-bs-sub">{c.condition}</p>
                                    <div className="relative mt-7 flex items-center justify-between border-t border-dashed border-black/10 pt-5">
                                        {/* 절취선 양 끝의 홈 */}
                                        <span className="absolute -left-15.25 -top-2.25 size-4 rounded-full border border-black/5 bg-[#F5F8F7]" aria-hidden="true" />
                                        <span className="absolute -right-15.25 -top-2.25 size-4 rounded-full border border-black/5 bg-[#F5F8F7]" aria-hidden="true" />
                                        <span className="text-[20px] text-bs-sub">{c.until}까지</span>
                                        <button type="button" disabled={done} onClick={() => download(c)} aria-label={`${c.title} 받기`}
                                            className={cn("flex items-center gap-4 text-[20px] font-bold", done ? "text-bs-sub" : "text-bs-mint hover:brightness-90")}>
                                            {done ? "받음" : "쿠폰 받기"} <Download className="size-5" />
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {tab === "get" && count < list.length && (
                    <div className="absolute inset-x-0 -bottom-6 text-center">
                        <button type="button" onClick={() => setCount((n) => n + PAGE)} className="w-75 rounded-full border border-black/5 bg-white py-3.5 text-[20px] font-bold text-[#284C45] shadow-sm transition hover:border-bs-mint hover:text-bs-mint">쿠폰 더보기 ({Math.min(count, list.length)} / {list.length})</button>
                    </div>
                )}
            </section>

            <section className="mt-20 px-8">
                <h2 className="text-[20px] font-bold text-[#284C45]">쿠폰 이용 안내</h2>
                <p className="mt-4 text-[20px] leading-6 text-bs-sub">쿠폰마다 사용 가능한 상품과 조건이 달라요.<br />결제 화면에서 적용 가능한 쿠폰을 확인해 주세요. 자세한 내용은 각 쿠폰의 안내를 확인해 주세요.</p>
            </section>

        </SubPageShell>
    );
}
