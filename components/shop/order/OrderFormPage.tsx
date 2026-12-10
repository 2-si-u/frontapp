"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, ChevronUp, CreditCard, Smartphone } from "lucide-react";
import { formatPrice } from "@/api/shop/shop.data";
import { COUPONS, CouponKey, FREE_COUPON, summarize, usableCoupons } from "@/api/shop/shop.order";
import { ShippingInfo } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useShippingStore from "@/stores/shop/useShippingStore";
import OrderShell, { BrandBanner } from "./OrderShell";
import OrderItems from "./OrderItems";
import CardOptions from "./CardOptions";
import PaymentModal, { PayMethod } from "./PaymentModal";
import { cn } from "@/lib/utils";

const WON = <span className="flex size-8.5 items-center justify-center rounded-full border border-current text-[20px] font-bold">₩</span>;

const METHODS: { key: PayMethod; label: string; icon: React.ReactNode }[] = [
    { key: "card", label: "카드", icon: <CreditCard className="size-8.5" strokeWidth={1.2} /> },
    { key: "transfer", label: "퀵계좌이체", icon: WON },
    { key: "easy", label: "간편결제", icon: <span className="flex h-7.5 w-10 items-center justify-center rounded-lg border border-current text-[20px] font-bold">Pay</span> },
    { key: "deposit", label: "무통장입금", icon: WON },
    { key: "phone", label: "핸드폰", icon: <Smartphone className="size-8.5" strokeWidth={1.1} /> },
];

const EASY_PAYS = [
    { name: "토스페이", color: "text-[#0064FF]" },
    { name: "네이버페이", color: "text-[#03A94D]" },
    { name: "페이코", color: "text-[#E22B2B]" },
    { name: "카카오페이", color: "text-[#3A2A10]" },
];

const EMPTY_SHIPPING: ShippingInfo = { name: "", phone: "", address: "", request: "" };

const SHIPPING_FIELDS: { key: keyof ShippingInfo; label: string; width: string }[] = [
    { key: "name", label: "받는 분", width: "w-[285px]" },
    { key: "phone", label: "휴대폰 번호", width: "w-[350px]" },
    { key: "address", label: "배송지", width: "w-172" },
    { key: "request", label: "배송 요청사항", width: "w-172" },
];

const title = "text-[22px] font-bold leading-7 text-[#284C45]";
const box = "mt-5.5 rounded-3xl border border-black/8";

export default function OrderFormPage() {
    const router = useRouter();
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const items = useBabyshopStore((s) => s.checkout);
    const couponKey = useBabyshopStore((s) => s.couponKey);
    const ownedCoupons = useBabyshopStore((s) => s.ownedCoupons);
    const completeOrder = useBabyshopStore((s) => s.completeOrder);
    const { setCouponKey, showToast } = useBabyshopStore.getState();

    // 지난 주문의 배송지가 있으면 채워서 잠가 두고, "배송지 변경"을 눌러야 고칠 수 있다.
    const saved = useShippingStore((s) => s.saved);
    const saveShipping = useShippingStore((s) => s.saveShipping);
    const [draft, setDraft] = useState<ShippingInfo | null>(null);
    const [editing, setEditing] = useState(false);
    const nameInput = useRef<HTMLInputElement>(null);
    const shipping = draft ?? saved ?? EMPTY_SHIPPING;
    const locked = saved !== null && !editing;
    const [method, setMethod] = useState<PayMethod>("easy");
    const [easy, setEasy] = useState(EASY_PAYS[0].name);
    const [card, setCard] = useState("");
    const [installment, setInstallment] = useState("일시불");
    const [agree, setAgree] = useState([false, false]);
    const [paying, setPaying] = useState(false);
    const [choosingCoupon, setChoosingCoupon] = useState(false);
    const [done, setDone] = useState(false);
    // 화면을 벗어난 뒤에도 상태가 보존되므로, 다음 주문 때 빈 화면이 나오지 않게 되돌린다.
    useEffect(() => () => setDone(false), []);

    const toggleEditing = () => {
        if (editing) { setDraft(null); setEditing(false); return; }
        setEditing(true);
        // 잠금이 풀린 다음에 첫 칸으로 이동한다.
        requestAnimationFrame(() => nameInput.current?.focus());
    };

    const sum = summarize(items, couponKey);
    const saleTotal = sum.original - sum.discount; // 쿠폰 최소 주문 금액과 비교하는 상품 금액
    const allAgreed = agree.every(Boolean);
    const methodLabel = method === "easy" ? `간편결제 · ${easy}`
        : method === "card" && card ? `카드 · ${card} · ${installment}`
        : METHODS.find((m) => m.key === method)!.label;

    const pay = () => {
        if (!shipping.name.trim() || !shipping.phone.trim() || !shipping.address.trim()) { showToast("배송지 정보를 모두 입력해 주세요."); return; }
        if (method === "card" && !card) { showToast("카드를 선택해 주세요."); return; }
        if (!allAgreed) { showToast("필수 항목에 동의해 주세요."); return; }
        setPaying(true);
    };

    const paid = useCallback((detail: string) => {
        const now = new Date();
        const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
        const payment = [methodLabel, detail].filter(Boolean).join(" / ") + (method === "deposit" ? " (입금 대기)" : "");
        setDone(true);
        setPaying(false);
        setAgree([false, false]);
        saveShipping(shipping);
        setDraft(null);
        setEditing(false);
        completeOrder({ number: `${date}-${String(now.getTime()).slice(-6)}`, items, shipping, total: sum.total, point: sum.point, payment });
        router.replace("/shop/order-complete");
    }, [methodLabel, method, items, shipping, sum, completeOrder, saveShipping, router, setDone, setPaying, setAgree, setDraft, setEditing]);

    if (!hydrated || done) return <OrderShell step={2}><div className="min-h-96" /></OrderShell>;

    if (items.length === 0) {
        return (
            <OrderShell step={2}>
                <div className="py-24 text-center">
                    <p className="text-xl font-bold text-[#284C45]">주문할 상품이 없어요</p>
                    <Link href="/shop/cart" className="mt-8 inline-block rounded-full bg-bs-mint px-14 py-4 text-[20px] font-bold text-white">장바구니로 가기</Link>
                </div>
            </OrderShell>
        );
    }

    return (
        <OrderShell step={2} desc="설레는 첫 준비, 마지막으로 확인해 주세요.">
            <div className="mt-8 flex items-start gap-10">
                <div className="min-w-0 flex-1">
                    <section>
                        <h2 className={title}>배송지 정보</h2>
                        <div className={cn(box, "relative space-y-[15px] px-8 pb-7.5 pt-6")}>
                            {SHIPPING_FIELDS.map((f) => (
                                <label key={f.key} className="flex items-center text-[20px]">
                                    <span className="w-30.5 shrink-0 text-bs-sub">{f.label}</span>
                                    <input id={`shipping-${f.key}`} ref={f.key === "name" ? nameInput : undefined} readOnly={locked} value={shipping[f.key]}
                                        onChange={(e) => setDraft({ ...shipping, [f.key]: e.target.value })}
                                        className={cn("h-12 max-w-full rounded-2xl border border-black/8 px-4 text-[#284C45]", locked && "bg-black/[0.03] outline-none", f.width)} />
                                </label>
                            ))}
                            {/* 저장된 배송지가 없을 때는 이미 입력할 수 있으므로 첫 칸으로만 이동한다. */}
                            <button type="button" onClick={() => (saved ? toggleEditing() : nameInput.current?.focus())}
                                className="absolute right-6 top-6 h-12 w-38 rounded-full border border-bs-mint bg-bs-mint-soft/40 text-[20px] font-bold text-bs-mint">{saved && editing ? "변경 취소" : "배송지 변경"}</button>
                        </div>
                    </section>

                    <section className="mt-8">
                        <div className="mb-5.5 flex items-end justify-between"><h2 className={title}>주문 상품</h2><span className="text-[20px] text-bs-sub">총 {items.length}개</span></div>
                        <OrderItems items={items} large />
                    </section>

                    <section className="mt-12">
                        <h2 className={title}>쿠폰 · 적립금</h2>
                        <div className={cn(box, "divide-y divide-black/8 px-6 text-[20px]")}>
                            <div className="flex flex-wrap items-center py-[18px]">
                                <span className="w-32.5 font-bold">쿠폰 할인</span>
                                <span className="flex h-12 flex-1 items-center rounded-xl bg-bs-mint-soft/40 px-5 text-[20px] font-bold text-bs-mint">{sum.coupon ? `${couponKey === "free" ? FREE_COUPON.name : COUPONS.find((c) => c.key === couponKey)?.name} -${formatPrice(sum.coupon)}` : "적용한 쿠폰이 없어요"}</span>
                                <button type="button" aria-expanded={choosingCoupon} onClick={() => setChoosingCoupon((v) => !v)} className="ml-4 h-12 w-36 rounded-full border border-black/10 font-bold">쿠폰 변경</button>
                                {choosingCoupon && (
                                    <div role="radiogroup" aria-label="쿠폰 선택" className="ml-32.5 mt-3 w-full space-y-2">
                                        {([
                                            ["free", `${FREE_COUPON.name} (전액 무료)`, false],
                                            ...usableCoupons(ownedCoupons).map((c) => [c.key, `${c.name} -${formatPrice(c.amount)} (${formatPrice(c.minPrice)} 이상)`, saleTotal < c.minPrice]),
                                            [null, "적용 안 함", false],
                                        ] as [CouponKey | null, string, boolean][]).map(([value, label, short]) => (
                                            <label key={label} className={cn("flex items-center gap-3 py-1", short ? "text-bs-sub" : "cursor-pointer")}>
                                                <input type="radio" name="coupon" disabled={short} checked={couponKey === value} onChange={() => { setCouponKey(value); setChoosingCoupon(false); }} className="size-4 accent-[#00CBA8]" />
                                                {label}
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="flex h-[69px] items-center"><span className="w-32.5 font-bold">적립금</span><span className="flex-1 text-bs-sub">보유 0P</span><span className="text-bs-sub">0P 사용</span></div>
                        </div>
                    </section>

                    <section className="mt-13">
                        <h2 className={title}>결제 방법</h2>
                        <div role="radiogroup" aria-label="결제 방법" className={cn(box, "mt-8 divide-y divide-black/8 px-6 py-1")}>
                            {METHODS.map((m) => (
                                <div key={m.key} className={cn(method === m.key && m.key === "easy" && "-mx-2 rounded-2xl bg-[#F4FAF8] px-2", method === m.key && m.key === "card" && "-mx-2 my-1 rounded-2xl !border border-bs-mint bg-[#F1FBFB] px-[7px]")}>
                                    <label className={cn("flex cursor-pointer items-center pl-1.5 text-[19px] text-[#284C45]", m.key === method && m.key === "easy" ? "h-19" : m.key === method && m.key === "card" ? "h-17" : "h-[89px]")}>
                                        <input type="radio" name="pay" checked={method === m.key} onChange={() => setMethod(m.key)} className="size-5.5 shrink-0 cursor-pointer appearance-none rounded-full border border-black/15 bg-white checked:border-bs-mint checked:bg-bs-mint checked:shadow-[inset_0_0_0_4px_white]" />
                                        <span className="ml-5 flex w-11 justify-center" aria-hidden="true">{m.icon}</span>
                                        <span className="ml-5">{m.label}</span>
                                        {m.key === "easy" && <ChevronDown className={cn("ml-7 size-5 transition", method !== "easy" && "-rotate-90")} aria-hidden="true" />}
                                        {m.key === "card" && method === "card" && <ChevronUp className="ml-auto mr-8 size-5" aria-hidden="true" />}
                                    </label>
                                    {m.key === "card" && method === "card" && <CardOptions card={card} installment={installment} onCard={setCard} onInstallment={setInstallment} />}
                                    {m.key === "easy" && method === "easy" && (
                                        <div className="pb-4.5 pl-[53px]">
                                            <div className="grid max-w-[750px] grid-cols-4 gap-3.5">
                                                {EASY_PAYS.map((p) => (
                                                    <button key={p.name} type="button" aria-pressed={easy === p.name} onClick={() => setEasy(p.name)}
                                                        className={cn("h-16 rounded-xl border bg-white text-[20px] font-bold", p.color, easy === p.name ? "border-bs-mint" : "border-black/5")}>{p.name}</button>
                                                ))}
                                            </div>
                                            <p className="mt-3 text-[20px] text-bs-sub">이용하실 간편결제를 선택해 주세요.</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="mt-18.5">
                        <h2 className={cn(title, "border-b border-black/10 pb-5")}>현금영수증</h2>
                        <button type="button" onClick={() => showToast("현금영수증 설정은 준비 중이에요.")}
                            className="mt-6 flex h-20 w-full items-center justify-between rounded-xl border border-black/10 px-6 text-[20px] text-bs-sub">
                            현금영수증 설정하기 <ChevronRight className="size-8 text-[#284C45]" strokeWidth={1.5} />
                        </button>
                    </section>
                </div>

                <aside className="sticky top-6 mt-2 w-[390px] shrink-0 rounded-3xl border border-black/8 px-6 pb-7.5 pt-7">
                    <h2 className={title}>결제 금액</h2>
                    <dl className="mt-7 space-y-[22px] text-[20px] leading-7">
                        {[
                            ["총 상품 금액", formatPrice(sum.original), false],
                            ["상품 할인", `-${formatPrice(sum.discount)}`, true],
                            ["쿠폰 할인", sum.coupon ? `-${formatPrice(sum.coupon)}` : "0원", sum.coupon > 0],
                            ["적립금 사용", "0P", false],
                            ["배송비", "무료", false],
                        ].map(([k, v, mint]) => (
                            <div key={String(k)} className="flex justify-between"><dt className="text-bs-sub">{k}</dt><dd className={cn("text-[20px] font-bold", mint ? "text-bs-mint" : "text-[#284C45]")}>{v}</dd></div>
                        ))}
                    </dl>
                    <div className="mt-7 flex items-center justify-between border-t border-black/10 pt-3.5">
                        <span className="text-[20px] font-bold">총 결제 금액</span>
                        <span className="text-3xl font-bold text-bs-mint">{formatPrice(sum.total)}</span>
                    </div>
                    <p className="mt-6 rounded-xl bg-bs-mint-soft/60 py-2.5 text-center text-[20px] font-bold leading-7 text-bs-mint">총 {formatPrice(sum.discount + sum.coupon)} 할인 · {sum.point.toLocaleString("ko-KR")}P 적립 예정</p>
                    <div className="mt-8 space-y-4 text-[20px]">
                        <label className="!mb-6 flex items-center gap-2.5 font-bold">
                            <input type="checkbox" checked={allAgreed} onChange={() => setAgree([!allAgreed, !allAgreed])} className="size-4 accent-[#00CBA8]" />
                            주문 내용을 확인하고 전체 동의합니다.
                        </label>
                        {["[필수] 구매 조건 및 결제 진행 동의", "[필수] 개인정보 수집·이용 및 제공 동의"].map((text, i) => (
                            <label key={text} className="flex items-center gap-2.5 text-bs-sub">
                                <input type="checkbox" checked={agree[i]} onChange={() => setAgree((a) => a.map((v, j) => (j === i ? !v : v)))} className="size-4 accent-[#00CBA8]" />
                                {text}
                            </label>
                        ))}
                    </div>
                    <button type="button" onClick={pay} className="mt-7.5 h-14 w-full rounded-full bg-bs-mint text-[20px] font-bold text-white transition hover:brightness-95">{formatPrice(sum.total)} 결제하기</button>
                </aside>
            </div>
            <BrandBanner large />
            {paying && <PaymentModal method={method} title={methodLabel} amount={sum.total} onClose={() => setPaying(false)} onPaid={paid} />}
        </OrderShell>
    );
}
