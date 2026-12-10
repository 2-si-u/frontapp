"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { formatPrice, getProduct } from "@/api/shop/shop.data";
import { cartKey, CouponKey, FREE_COUPON, summarize, usableCoupons } from "@/api/shop/shop.order";
import { ShippingInfo } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useShippingStore from "@/stores/shop/useShippingStore";
import PaymentModal, { PayMethod } from "../order/PaymentModal";
import ProductThumb from "../ProductThumb";
import { MobileBar, MobileMain, StepBar } from "./MobileShell";
import { cn } from "@/lib/utils";

const METHODS: { key: PayMethod; label: string }[] = [
    { key: "card", label: "신용·체크카드" },
    { key: "easy", label: "간편결제" },
    { key: "transfer", label: "계좌이체" },
    { key: "deposit", label: "무통장입금" },
];
const EASY_PAYS = ["토스페이", "네이버페이", "페이코", "카카오페이"];
const CARDS = ["삼성", "신한", "KB국민", "NH농협", "롯데", "BC", "우리", "하나", "현대"];
const INSTALLMENTS = ["일시불", "2개월", "3개월", "6개월"];
const EMPTY: ShippingInfo = { name: "", phone: "", address: "", request: "" };
const FIELDS: { key: keyof ShippingInfo; label: string; area?: boolean }[] = [
    { key: "name", label: "받는 분" },
    { key: "phone", label: "휴대폰 번호" },
    { key: "address", label: "배송지", area: true },
    { key: "request", label: "배송 요청사항" },
];
const box = "rounded-3xl border border-[#E1E9E6] bg-white";
const input = "w-full rounded-2xl border border-[#E1E9E6] bg-white px-4 text-[14px] outline-none focus:border-bs-mint";

// 주문서 작성 (mobile/order-from.png 시안). 주문 처리 규칙은 PC 주문서와 같다.
export default function MobileOrderForm() {
    const router = useRouter();
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const items = useBabyshopStore((s) => s.checkout);
    const couponKey = useBabyshopStore((s) => s.couponKey);
    const ownedCoupons = useBabyshopStore((s) => s.ownedCoupons);
    const completeOrder = useBabyshopStore((s) => s.completeOrder);
    const { setCouponKey, showToast } = useBabyshopStore.getState();

    const saved = useShippingStore((s) => s.saved);
    const saveShipping = useShippingStore((s) => s.saveShipping);
    const [draft, setDraft] = useState<ShippingInfo | null>(null);
    const [editing, setEditing] = useState(false);
    const nameInput = useRef<HTMLInputElement>(null);
    const shipping = draft ?? saved ?? EMPTY;
    const locked = saved !== null && !editing;
    const [method, setMethod] = useState<PayMethod>("card");
    const [easy, setEasy] = useState(EASY_PAYS[0]);
    const [card, setCard] = useState("");
    const [installment, setInstallment] = useState("일시불");
    const [agree, setAgree] = useState([false, false]);
    const [paying, setPaying] = useState(false);
    const [done, setDone] = useState(false);
    useEffect(() => () => setDone(false), []);

    const sum = summarize(items, couponKey);
    const saleTotal = sum.original - sum.discount; // 쿠폰 최소 주문 금액과 비교하는 상품 금액
    const allAgreed = agree.every(Boolean);
    const methodLabel = method === "easy" ? `간편결제 · ${easy}`
        : method === "card" && card ? `카드 · ${card} · ${installment}`
        : METHODS.find((m) => m.key === method)!.label;

    const toggleEditing = () => {
        if (!saved) { nameInput.current?.focus(); return; }
        if (editing) { setDraft(null); setEditing(false); return; }
        setEditing(true);
        requestAnimationFrame(() => nameInput.current?.focus());
    };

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

    const head = (
        <div className="px-5 pt-6">
            <h2 className="text-[26px] font-bold">주문서 작성</h2>
            <p className="mt-2 text-[12px] text-[#82958E]">설레는 첫 준비, 마지막으로 확인해 주세요.</p>
            <div className="mt-5"><StepBar step={2} /></div>
        </div>
    );

    if (!hydrated || done) return <MobileMain><MobileBar title="주문 / 결제" />{head}<div className="min-h-64" /></MobileMain>;
    if (items.length === 0) {
        return (
            <MobileMain>
                <MobileBar title="주문 / 결제" />
                <div className="px-5 py-24 text-center">
                    <p className="text-[18px] font-bold">주문할 상품이 없어요</p>
                    <Link href="/shop/cart" className="mt-8 inline-block rounded-full bg-bs-mint px-10 py-3.5 text-[13px] font-bold text-white">장바구니로 가기</Link>
                </div>
            </MobileMain>
        );
    }

    return (
        <MobileMain>
            <MobileBar title="주문 / 결제" />
            {head}

            <section className="mt-8 px-5">
                <div className="flex items-center justify-between px-1"><h2 className="text-[20px] font-bold">배송지 정보</h2><button type="button" onClick={toggleEditing} className="text-[12px] text-[#82958E]">{saved && editing ? "변경 취소" : "배송지 변경"}</button></div>
                <div className={cn(box, "mt-4 space-y-4 px-4 pb-6 pt-5")}>
                    {FIELDS.map((f) => (
                        <label key={f.key} className="block">
                            <span className="text-[11px] text-[#82958E]">{f.label}</span>
                            {f.area ? (
                                <textarea readOnly={locked} rows={2} value={shipping[f.key]} onChange={(e) => setDraft({ ...shipping, [f.key]: e.target.value })} className={cn(input, "mt-2 resize-none py-3.5", locked && "bg-[#F6F8F7]")} />
                            ) : (
                                <input ref={f.key === "name" ? nameInput : undefined} readOnly={locked} value={shipping[f.key]} onChange={(e) => setDraft({ ...shipping, [f.key]: e.target.value })} className={cn(input, "mt-2 h-12", locked && "bg-[#F6F8F7]")} />
                            )}
                        </label>
                    ))}
                    <p className="text-[11px] text-[#82958E]">배송지 정보를 정확하게 확인해 주세요.</p>
                </div>
            </section>

            <section className="mt-10 px-5">
                <div className="flex items-end justify-between px-1"><h2 className="text-[20px] font-bold">주문 상품</h2><span className="text-[11px] text-[#82958E]">총 {items.length}개</span></div>
                <ul className={cn(box, "mt-4 divide-y divide-[#E6E9E8] px-4")}>
                    {items.map((item) => {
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

            <section className="mt-10 px-5">
                <h2 className="px-1 text-[20px] font-bold">쿠폰 · 적립금</h2>
                <div className={cn(box, "mt-4 px-4 py-4")}>
                    <div className="flex items-center justify-between"><span className="text-[13px] font-bold">쿠폰 할인</span><span className="text-[11px] text-bs-mint">{couponKey ? "1개 적용" : "적용 안 함"}</span></div>
                    {([
                        ["free", `${FREE_COUPON.name} (전액 무료)`, 0],
                        ...usableCoupons(ownedCoupons).map((c) => [c.key, `${c.name} -${formatPrice(c.amount)}`, c.minPrice]),
                    ] as [CouponKey, string, number][]).map(([key, label, minPrice]) => (
                        <button key={key} type="button" disabled={saleTotal < minPrice} aria-pressed={couponKey === key} onClick={() => setCouponKey(couponKey === key ? null : key)}
                            className={cn("mt-3 flex h-12 w-full items-center gap-3 rounded-xl px-4 text-left text-[13px] font-bold", couponKey === key ? "bg-[#E6F8F5] text-bs-mint" : "bg-[#F6F8F7] text-[#82958E]")}>
                            {couponKey === key ? <Check className="size-4" /> : null}
                            {label}{saleTotal < minPrice ? ` (${formatPrice(minPrice)} 이상)` : couponKey !== key && " (눌러서 적용)"}
                        </button>
                    ))}
                    <div className="mt-4 flex items-center justify-between border-t border-[#E6E9E8] pt-4 text-[13px]"><span className="font-bold">적립금</span><span className="text-[11px] text-[#82958E]">보유 0P</span></div>
                    <p className="mt-1.5 text-[11px] text-[#82958E]">0P</p>
                </div>
            </section>

            <section className="mt-10 px-5">
                <h2 className="px-1 text-[20px] font-bold">결제 수단</h2>
                <div className={cn(box, "mt-4 px-4 py-5")}>
                    <div role="radiogroup" aria-label="결제 수단" className="grid grid-cols-2 gap-2.5">
                        {METHODS.map((m) => (
                            <button key={m.key} type="button" role="radio" aria-checked={method === m.key} onClick={() => setMethod(m.key)}
                                className={cn("h-11 rounded-full border text-[13px] font-bold", method === m.key ? "border-bs-mint bg-white text-bs-mint" : "border-[#E1E9E6] text-[#284C45]")}>{m.label}</button>
                        ))}
                    </div>
                    {method === "card" && (
                        <div className="mt-4 space-y-2.5">
                            <label className="relative block">
                                <span className="sr-only">카드사 선택</span>
                                <select value={card} onChange={(e) => setCard(e.target.value)} className="h-12 w-full appearance-none rounded-xl bg-[#F1F6F4] px-4 text-[13px] text-[#82958E] outline-none">
                                    <option value="">카드를 선택해 주세요</option>
                                    {CARDS.map((c) => <option key={c}>{c}</option>)}
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#82958E]" />
                            </label>
                            <label className="relative block">
                                <span className="sr-only">할부 선택</span>
                                <select value={installment} onChange={(e) => setInstallment(e.target.value)} className="h-10 w-full appearance-none bg-transparent px-1 text-[12px] text-[#82958E] outline-none">
                                    {INSTALLMENTS.map((v) => <option key={v}>{v}</option>)}
                                </select>
                            </label>
                        </div>
                    )}
                    {method === "easy" && (
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                            {EASY_PAYS.map((name) => (
                                <button key={name} type="button" aria-pressed={easy === name} onClick={() => setEasy(name)}
                                    className={cn("h-11 rounded-xl border text-[13px] font-bold", easy === name ? "border-bs-mint bg-[#E6F8F5] text-bs-mint" : "border-[#E1E9E6] text-[#4B5F59]")}>{name}</button>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="mt-10 px-5">
                <h2 className="px-1 text-[20px] font-bold">결제 금액</h2>
                <div className={cn(box, "mt-4 px-5 pb-5 pt-5")}>
                    <dl className="space-y-4 text-[13px]">
                        {([
                            ["총 상품 금액", formatPrice(sum.original), false],
                            ["상품 할인", `-${formatPrice(sum.discount)}`, true],
                            ["쿠폰 할인", sum.coupon ? `-${formatPrice(sum.coupon)}` : "0원", sum.coupon > 0],
                            ["적립금 사용", "0P", false],
                            ["배송비", "무료", false],
                        ] as const).map(([k, v, mint]) => (
                            <div key={k} className="flex justify-between"><dt className="text-[#82958E]">{k}</dt><dd className={cn("font-bold", mint && "text-bs-mint")}>{v}</dd></div>
                        ))}
                    </dl>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E6E9E8] pt-4"><span className="text-[13px] font-bold">총 결제 금액</span><span className="text-[28px] font-bold text-bs-mint">{formatPrice(sum.total)}</span></div>
                    <p className="mt-4 rounded-xl bg-[#E6F8F5] py-2.5 text-center text-[11px] font-bold text-bs-mint">총 {formatPrice(sum.discount + sum.coupon)} 할인 · {sum.point.toLocaleString("ko-KR")}P 적립 예정</p>
                </div>
            </section>

            <section className="mt-8 px-6">
                <label className="flex items-center gap-3 text-[13px] font-bold">
                    <AgreeBox checked={allAgreed} onChange={() => setAgree([!allAgreed, !allAgreed])} />주문 내용을 확인하고 전체 동의합니다.
                </label>
                <div className="mt-4 space-y-3.5 border-t border-[#E6E9E8] pt-4">
                    {["[필수] 구매 조건 및 결제 진행 동의", "[필수] 개인정보 수집·이용 및 제공 동의"].map((text, i) => (
                        <label key={text} className="flex items-center gap-3 text-[11px] text-[#82958E]">
                            <AgreeBox checked={agree[i]} onChange={() => setAgree((a) => a.map((v, j) => (j === i ? !v : v)))} small />{text}<ChevronRight className="ml-auto size-4" />
                        </label>
                    ))}
                </div>
            </section>

            <p className="mt-6 text-center text-[11px] text-[#82958E]">선택한 상품과 배송 정보를 다시 확인해 주세요.</p>
            <div className="mt-4 px-5"><button type="button" onClick={pay} className="h-[52px] w-full rounded-full bg-bs-mint text-[17px] font-bold text-white">{formatPrice(sum.total)} 결제하기</button></div>
            <p className="mt-4 text-center text-[11px] text-[#82958E]">주문 완료 후 배송 준비가 시작됩니다.</p>
            {paying && <PaymentModal method={method} title={methodLabel} amount={sum.total} onClose={() => setPaying(false)} onPaid={paid} />}
        </MobileMain>
    );
}

// 시안의 민트 체크 박스
function AgreeBox({ checked, onChange, small = false }: { checked: boolean; onChange: () => void; small?: boolean }) {
    return (
        <span className={cn("relative inline-flex shrink-0", small ? "size-5" : "size-6")}>
            <input type="checkbox" checked={checked} onChange={onChange} className="peer size-full cursor-pointer appearance-none rounded-md border border-[#D5DDDA] bg-white checked:border-transparent checked:bg-bs-mint" />
            <Check className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden="true" />
        </span>
    );
}
