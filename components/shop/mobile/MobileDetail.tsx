"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronUp, Heart, Leaf, Lock, Minus, Plus, Share2, Shirt, Star, Ticket, Truck, ShoppingBag } from "lucide-react";
import { Product } from "@/types/shop/shop.type";
import { discountRate, formatPrice, INQUIRIES } from "@/api/shop/shop.data";
import { getDetailCopy, getReviews } from "@/api/shop/shop.detail";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import ProductThumb from "../ProductThumb";
import { BottomBar, MobileBar, MobileMain } from "./MobileShell";
import { cn } from "@/lib/utils";

const FEATURE_ICONS = [Heart, Leaf, Shirt];
const COLLAPSED = 900;
const REVIEWS_PER = 3;

// 리뷰 점수 분포(PC 상품 상세와 같은 환산)
function distribution(total: number): [number, number][] {
    const four = Math.round((total * 21) / 128);
    const three = Math.round((total * 4) / 128);
    return [[5, total - four - three], [4, four], [3, three], [2, 0], [1, 0]];
}

// 주소 해시(#sec-review 등)는 PC 화면의 숨겨진 구역을 가리키므로, 모바일 구역으로 옮겨 준다.
// 위쪽의 지연 로딩 이미지가 뒤늦게 높이를 바꿔도 제자리에 오도록 몇 번 더 맞춘다.
function useMobileHash() {
    useEffect(() => {
        const id = window.location.hash.replace("#sec-", "");
        if (!id) return;
        const go = () => document.getElementById(`m-${id}`)?.scrollIntoView({ behavior: "instant", block: "start" });
        const timers = [300, 900, 1800, 3000].map((ms) => window.setTimeout(go, ms));
        return () => timers.forEach(window.clearTimeout);
    }, []);
}

function Accordion({ id, title, desc, defaultOpen = false, children }: { id: string; title: string; desc: string; defaultOpen?: boolean; children: ReactNode }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <section id={`m-${id}`} className="scroll-mt-16 px-5 pt-12">
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-left">
                <h2 className="text-[22px] font-bold">{title}</h2>
                {open ? <ChevronUp className="size-6 text-[#82958E]" strokeWidth={1.4} /> : <ChevronDown className="size-6 text-[#82958E]" strokeWidth={1.4} />}
            </button>
            <p className="mt-2 text-[12px] text-[#82958E]">{desc}</p>
            {open && <div className="mt-5">{children}</div>}
        </section>
    );
}

// 상품 상세 (mobile/product-info.png 시안)
export default function MobileDetail({ product }: { product: Product }) {
    const router = useRouter();
    useMobileHash();
    const wished = useBabyshopStore((s) => s.wishlist.includes(product.id));
    const toggleWish = useBabyshopStore((s) => s.toggleWish);
    const addToCart = useBabyshopStore((s) => s.addToCart);
    const startCheckout = useBabyshopStore((s) => s.startCheckout);
    const showToast = useBabyshopStore((s) => s.showToast);
    // 선택자가 새 배열을 돌려주면 무한 갱신이 되므로, 저장된 배열을 그대로 받아 아래에서 거른다.
    const allReviews = useBoardStore((s) => s.reviews);
    const allInquiries = useBoardStore((s) => s.inquiries);
    const myReviews = allReviews.filter((r) => r.productId === product.id);
    const myInquiries = allInquiries.filter((q) => q.productId === product.id);

    const [thumb, setThumb] = useState(0);
    const [option, setOption] = useState(product.options[0].name);
    const [qty, setQty] = useState(1);
    const [openAll, setOpenAll] = useState(false);
    const [reviewPage, setReviewPage] = useState(1);
    const [openInquiry, setOpenInquiry] = useState<number | null>(null);

    const copy = getDetailCopy(product);
    const img = (i: number) => product.images[i] ?? product.images[0];
    const fit = copy.imageFit === "contain" ? "object-contain" : "object-cover";
    const swatches = copy.swatchOnly ? product.options : product.options.slice(0, 2);
    const total = product.price * qty;

    // 리뷰: 내가 쓴 리뷰를 맨 앞에 두고 개수·평점·분포에 더한다.
    const reviewTotal = product.reviewCount + myReviews.length;
    const rating = myReviews.length ? Math.round(((product.rating * product.reviewCount + myReviews.reduce((s, r) => s + r.rating, 0)) / reviewTotal) * 10) / 10 : product.rating;
    const dist = distribution(product.reviewCount).map(([score, n]) => [score, n + myReviews.filter((r) => r.rating === score).length] as const);
    const max = Math.max(1, ...dist.map(([, n]) => n));
    const reviews = [
        ...myReviews.map((r) => ({ ...r, photo: r.photos[0] as string | undefined })),
        ...getReviews(product.id).map((r) => ({ ...r, option: product.options[(r.id - 1) % product.options.length].name, photo: r.photo ? product.images[(r.id - 1) % product.images.length] : undefined })),
    ];
    const reviewPages = Math.ceil(reviews.length / REVIEWS_PER);
    const reviewItems = reviews.slice((reviewPage - 1) * REVIEWS_PER, reviewPage * REVIEWS_PER);
    const photos = reviews.some((r) => r.photo) ? product.images.slice(0, 3) : [];

    const inquiries = [
        ...myInquiries.map((q) => ({ id: q.id, answered: false, secret: false, mine: true, author: "나", date: q.date, title: `[${q.type}] ${q.title}`, answer: "", content: q.content as string | undefined })),
        ...INQUIRIES.slice(0, product.inquiryCount).map((q) => ({ ...q, mine: false, content: undefined as string | undefined })),
    ];

    const buy = () => {
        startCheckout([{ productId: product.id, option, quantity: qty }]);
        router.push("/shop/order-form");
    };

    return (
        <MobileMain className="bs-detail pb-28">
            <MobileBar title="베이비샵" actions />

            <div className="px-5 pt-5">
                <div className="relative overflow-hidden rounded-[24px] bg-[#F8F6F1]">
                    <ProductThumb emoji={product.emoji} tint={product.tint} size="lg" src={img(thumb)} alt={product.name} className="aspect-square w-full" />
                    {product.id === 1 && <span className="absolute left-3 top-3 rounded-full bg-bs-mint px-4 py-1.5 text-[11px] font-bold text-white">BEST 01</span>}
                </div>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
                    {product.images.map((src, i) => (
                        <button key={src} type="button" aria-label={`이미지 ${i + 1}`} aria-pressed={thumb === i} onClick={() => setThumb(i)}
                            className={cn("w-[calc((100%-1.5rem)/4)] shrink-0 overflow-hidden rounded-xl border-2", thumb === i ? "border-bs-mint" : "border-transparent")}>
                            <ProductThumb emoji={product.emoji} tint={product.tint} src={src} alt={`${product.name} ${i + 1}`} size="sm" className="aspect-[4/3] w-full" />
                        </button>
                    ))}
                </div>
            </div>

            <section className="px-5 pt-6">
                <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold tracking-wide text-bs-mint">{product.brand} / MOM&apos;S COMFORT</p>
                    <button type="button" aria-label="공유하기" onClick={() => { navigator.clipboard?.writeText(window.location.href); showToast("링크를 복사했어요."); }}><Share2 className="size-4.5 text-[#82958E]" /></button>
                </div>
                <h1 className="mt-3 text-[25px] font-bold leading-snug">{product.name}</h1>
                <p className="mt-3 text-[12px] text-[#82958E]">{product.summary}</p>
                <p className="mt-4 flex items-center gap-2 text-[12px]">
                    <span className="flex gap-0.5" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className={cn("size-4", i < Math.round(rating) ? "fill-[#EDBB3A] text-[#EDBB3A]" : "text-gray-300")} />)}</span>
                    <b>{rating}</b>
                    <a href="#m-review" onClick={(e) => { e.preventDefault(); document.getElementById("m-review")?.scrollIntoView({ behavior: "smooth" }); }} className="text-[#82958E]">리뷰 {reviewTotal}개</a>
                </p>
                <p className="mt-6 text-[12px] text-[#A8B3AF] line-through">{formatPrice(product.originalPrice)}</p>
                <p className="flex items-baseline gap-3"><span className="text-[26px] font-bold text-bs-mint">{discountRate(product)}%</span><span className="text-[32px] font-bold">{formatPrice(product.price)}</span></p>

                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#7359D9] bg-[#FFEC6B] px-4 py-3">
                    <Ticket className="size-7 shrink-0 text-[#7359D9]" strokeWidth={1.4} />
                    <div className="flex-1 text-[10px] text-[#7359D9]">첫 구매 고객님께<b className="mt-0.5 block text-[13px]">3,000원 할인쿠폰</b></div>
                    <button type="button" onClick={() => showToast("쿠폰을 받았어요 🎟️")} className="h-8 rounded-lg bg-white px-5 text-[12px] font-bold text-[#7359D9]">받기</button>
                </div>

                <dl className="mt-6 space-y-3 text-[12px]">
                    {[["배송", "무료배송 · 제주/도서산간 별도"], ["혜택", `최대 ${Math.floor(product.price / 100).toLocaleString("ko-KR")}P 적립`], ["출고", "영업일 기준 1~2일"]].map(([k, v]) => (
                        <div key={k} className="flex gap-6"><dt className="w-10 text-[#82958E]">{k}</dt><dd>{v}</dd></div>
                    ))}
                </dl>

                <div className="mt-6 border-t border-[#E6E9E8] pt-5">
                    <p className="text-[13px] font-bold">색상 선택</p>
                    <div role="radiogroup" aria-label="색상 선택" className="mt-3 grid grid-cols-2 gap-2.5">
                        {product.options.map((o) => (
                            <button key={o.name} type="button" role="radio" aria-checked={option === o.name} onClick={() => setOption(o.name)}
                                className={cn("flex h-12 items-center gap-2.5 rounded-full border px-3.5 text-[12px] font-bold", option === o.name ? "border-bs-mint" : "border-[#E1E9E6]")}>
                                <span className="size-5.5 shrink-0 rounded-full border border-black/5" style={{ backgroundColor: o.swatch }} />
                                <span className="min-w-0 flex-1 truncate text-left">{o.name}</span>
                                {option === o.name && <Check className="size-3.5 shrink-0 text-bs-mint" />}
                            </button>
                        ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#F6F5F1] px-4 py-3.5">
                        <div className="min-w-0"><p className="truncate text-[12px] font-bold">{option} / 기본형</p><p className="mt-1 text-[11px] text-[#82958E]">수량</p></div>
                        <div className="flex h-10 items-center gap-4 rounded-xl border border-[#E1E6E4] bg-white px-3">
                            <button type="button" aria-label="수량 감소" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="disabled:opacity-30"><Minus className="size-4" /></button>
                            <span className="w-4 text-center text-[13px] font-bold" aria-live="polite">{qty}</span>
                            <button type="button" aria-label="수량 증가" disabled={qty >= 10} onClick={() => setQty((q) => q + 1)} className="disabled:opacity-30"><Plus className="size-4" /></button>
                        </div>
                    </div>
                    <p className="mt-4 flex items-end justify-between"><span className="text-[12px] text-[#82958E]">총 상품 금액</span><span className="text-[26px] font-bold">{formatPrice(total)}</span></p>
                    <div className="mt-5 flex gap-2.5">
                        <button type="button" aria-label={wished ? "찜 해제" : "찜하기"} aria-pressed={wished} onClick={() => toggleWish(product.id)} className="flex size-[52px] shrink-0 items-center justify-center"><Heart className={cn("size-6", wished ? "fill-rose-500 text-rose-500" : "text-[#4B5563]")} strokeWidth={1.4} /></button>
                        <button type="button" onClick={() => addToCart({ productId: product.id, option, quantity: qty })} className="h-[52px] flex-1 rounded-full border border-bs-mint text-[14px] font-bold text-bs-mint">장바구니</button>
                        <button type="button" onClick={buy} className="h-[52px] flex-[1.5] rounded-full bg-bs-mint text-[14px] font-bold text-white">바로 구매하기</button>
                    </div>
                </div>

                <div className="mt-6 flex items-center gap-4 rounded-2xl bg-bs-mint px-5 py-4 text-white">
                    <Heart className="size-6 shrink-0" strokeWidth={1.4} />
                    <div><p className="text-[13px] font-bold">엄마의 쉼도, 소중한 준비니까.</p><p className="mt-0.5 text-[11px]">매일의 휴식에 포근함을 더해 주세요.</p></div>
                </div>
            </section>

            <section id="m-desc" className="scroll-mt-16 px-5 pt-20">
                <p className="text-[10px] font-bold tracking-wide text-bs-mint">{copy.eyebrow}</p>
                <h2 className="mt-3 text-[26px] font-bold leading-[1.45]">{copy.headline[0]}<br />{copy.headline[1]}</h2>
                <p className="mt-5 whitespace-pre-line text-[12px] leading-6 text-[#82958E]">{copy.intro}</p>
                <ProductThumb emoji={product.emoji} tint={product.tint} src={img(1)} alt={product.name} className={cn("mt-8 aspect-[4/3] w-full rounded-[24px]", fit)} />
                <div className="mt-5 space-y-3.5">
                    {product.features.map((f, i) => {
                        const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
                        return (
                            <article key={f.title} className="rounded-3xl border border-[#E1E9E6] px-6 py-5">
                                <div className="flex items-center justify-between"><span className="text-[11px] font-bold text-bs-mint">{String(i + 1).padStart(2, "0")}</span><Icon className="size-5 text-bs-mint" aria-hidden="true" /></div>
                                <h3 className="mt-2 text-[16px] font-bold">{f.title}</h3>
                                <p className="mt-2 break-keep text-[12px] leading-5 text-[#82958E]">{f.desc}</p>
                            </article>
                        );
                    })}
                </div>

                <article className="mt-14 rounded-[24px] bg-[#FFF6C2] px-6 py-8">
                    <p className="text-[10px] font-bold tracking-wide text-bs-mint">{copy.bannerEyebrow}</p>
                    <h3 className="mt-3 text-[22px] font-bold leading-snug">{copy.bannerTitle[0]}<br />{copy.bannerTitle[1]}</h3>
                    <p className="mt-4 whitespace-pre-line break-keep text-[12px] leading-5 text-[#7B7A55]">{copy.bannerDesc}</p>
                </article>
                <ProductThumb emoji="🧵" tint="#FFFBD1" src={img(2)} alt={`${product.name} 디테일`} className={cn("mt-8 aspect-[4/3] w-full rounded-[24px]", fit)} />
                <div className="mt-4 flex flex-wrap gap-2.5">
                    {copy.points.map((p) => <span key={p.label} className="rounded-full bg-[#E6F8F5] px-4 py-2 text-[11px] font-bold text-[#4B5F59]">{p.label}</span>)}
                </div>

                {product.options.length >= 2 && (
                    <div className="mt-16">
                        <p className="text-[10px] font-bold tracking-wide text-bs-mint">COLOR PALETTE</p>
                        <h3 className="mt-3 text-[22px] font-bold leading-snug">{copy.paletteTitle}</h3>
                        <p className="mt-3 text-[12px] text-[#82958E]">취향에 맞는 색상을 골라보세요.</p>
                        <div className="mt-6 space-y-8">
                            {swatches.map((o, i) => (
                                <figure key={o.name}>
                                    {copy.swatchOnly
                                        ? <div className="aspect-[2/1] w-full rounded-3xl border border-black/5" style={{ backgroundColor: o.swatch }} aria-hidden="true" />
                                        : <ProductThumb emoji={product.emoji} tint={o.swatch} src={img(i === 0 ? 1 : 3)} alt={`${product.name} ${o.name}`} className="aspect-[4/3] w-full rounded-3xl" />}
                                    <figcaption className="mt-3 flex items-center gap-2.5 px-2 text-[13px] font-bold"><span className="size-4.5 rounded-full border border-black/10" style={{ backgroundColor: o.swatch }} />{o.name}</figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            <section id="m-info" className="scroll-mt-16 px-5 pt-20">
                <h2 className="text-[22px] font-bold">상품 정보</h2>
                <p className="mt-2 text-[12px] text-[#82958E]">주문 전 구성과 관리 방법을 확인해 주세요.</p>
                <table className="mt-5 w-full border-t border-bs-ink text-[12px] leading-5"><tbody>
                    {product.specs.map((s) => (
                        <tr key={s.label} className="border-b border-[#E6E9E8]">
                            <th scope="row" className="w-24 bg-[#F6F5F1] px-4 py-4 text-left align-top font-bold">{s.label}</th>
                            <td className="break-keep px-4 py-4 text-[#4B5F59]">{s.value}</td>
                        </tr>
                    ))}
                </tbody></table>

                {product.detailImages.length > 0 && (
                    <div className="mt-10">
                        <div className="relative overflow-hidden rounded-2xl" style={openAll ? undefined : { maxHeight: COLLAPSED }}>
                            {product.detailImages.flat().map((src, i) => (
                                src.endsWith(".mp4")
                                    ? <video key={src} src={src} aria-label={`${product.name} 상세 ${i + 1}`} autoPlay muted loop playsInline preload="metadata" className="block h-auto w-full" />
                                    // eslint-disable-next-line @next/next/no-img-element
                                    : <img key={src} src={src} alt={`${product.name} 상세 설명 ${i + 1}`} loading="lazy" decoding="async" className="block h-auto w-full" />
                            ))}
                            {!openAll && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-white/0 to-white" />}
                        </div>
                        <button type="button" aria-expanded={openAll} onClick={() => setOpenAll(!openAll)} className="mt-4 flex h-12 w-full items-center justify-center gap-1.5 rounded-full border border-[#BFE9DF] text-[13px] font-bold">
                            {openAll ? "상품 상세 접기" : "상품 상세 더보기"}{openAll ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                        </button>
                    </div>
                )}
            </section>

            <section id="m-review" className="scroll-mt-16 pt-20">
                <div className="flex items-start justify-between px-5">
                    <div><h2 className="text-[22px] font-bold">함께 써본 엄마들의 이야기</h2><p className="mt-3 text-[12px] text-[#82958E]">리뷰 {reviewTotal}</p></div>
                    <button type="button" onClick={() => router.push(`/shop/review?productId=${product.id}`)} className="mt-9 h-10 shrink-0 rounded-full border border-bs-mint px-5 text-[13px] font-bold text-bs-mint">리뷰 작성</button>
                </div>
                <div className="mx-3 mt-5 rounded-[24px] bg-[#7359D9] px-5 py-6 text-white">
                    <div className="flex items-center gap-5">
                        <div className="w-28 shrink-0 text-center">
                            <p className="text-[32px] font-bold leading-none">{rating}</p>
                            <p className="mt-2 flex justify-center gap-0.5" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-3.5 fill-[#FFEC6B] text-[#FFEC6B]" />)}</p>
                            <p className="mt-2 text-[10px]">{reviewTotal}개의 소중한 리뷰</p>
                        </div>
                        <ul className="min-w-0 flex-1 space-y-1.5 text-[9px]">
                            {dist.map(([score, n]) => (
                                <li key={score} className="flex items-center gap-2"><span className="w-5">{score}점</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/80"><span className="block h-full rounded-full bg-bs-mint" style={{ width: `${(n / max) * 100}%` }} /></span><span className="w-6 text-right">{n}</span></li>
                            ))}
                        </ul>
                    </div>
                    {photos.length > 0 && (
                        <div className="mt-5 border-t border-white/30 pt-4">
                            <p className="text-[10px]">사진으로 만나는 사용 후기</p>
                            <div className="mt-3 grid grid-cols-3 gap-2">
                                {photos.map((src, i) => <ProductThumb key={src} emoji={product.emoji} tint={product.tint} src={src} alt={`${product.name} 후기 사진 ${i + 1}`} size="sm" className="aspect-[4/3] w-full rounded-lg" />)}
                            </div>
                        </div>
                    )}
                </div>
                <h3 className="mt-8 border-b border-[#E6E9E8] px-6 pb-4 text-[15px] font-bold">전체 리뷰</h3>
                <ul className="divide-y divide-[#E6E9E8]">
                    {reviewItems.map((r) => (
                        <li key={r.id} className="px-6 py-6">
                            <p className="flex items-center justify-between"><span className="flex gap-0.5" aria-label={`별점 ${r.rating}점`}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} className={cn("size-3.5", i < r.rating ? "fill-[#F6C945] text-[#F6C945]" : "text-gray-300")} />)}</span><span className="text-[10px] text-[#82958E]">{r.date}</span></p>
                            <p className="mt-1.5 text-[11px] text-[#82958E]">{r.author} · 구매 인증</p>
                            <p className="mt-3 break-keep text-[15px] font-bold">{r.title}</p>
                            <p className="mt-2 whitespace-pre-line break-words text-[12px] leading-5 text-[#4B5F59]">{r.content}</p>
                            <div className="mt-4 flex items-center gap-4">
                                {r.photo && <ProductThumb emoji={product.emoji} tint={product.tint} src={r.photo} alt={`${r.author} 후기 사진`} size="sm" className="size-[72px] shrink-0 rounded-2xl" />}
                                <p className="text-[11px] text-[#82958E]">선택 옵션<span className="mt-1 block text-[13px] text-[#284C45]">{r.option}</span></p>
                            </div>
                        </li>
                    ))}
                </ul>
                {reviewPages > 1 && (
                    <nav aria-label="리뷰 페이지" className="mt-4 flex items-center justify-center gap-2 text-[13px] text-[#82958E]">
                        {Array.from({ length: reviewPages }, (_, i) => i + 1).slice(0, 5).map((n) => (
                            <button key={n} type="button" aria-current={reviewPage === n ? "page" : undefined} onClick={() => setReviewPage(n)} className={cn("size-8 rounded-full", reviewPage === n && "bg-bs-mint font-bold text-white")}>{n}</button>
                        ))}
                    </nav>
                )}
            </section>

            <Accordion id="inquiry" title="상품 문의" desc="궁금한 점을 남겨주시면 안내해 드려요." defaultOpen>
                <div className="flex justify-end"><button type="button" onClick={() => router.push(`/shop/inquiry?productId=${product.id}`)} className="-mt-14 h-9 rounded-full border border-bs-mint px-5 text-[12px] font-bold text-bs-mint">문의하기</button></div>
                {inquiries.length === 0 ? <p className="rounded-2xl bg-[#F6F5F1] py-10 text-center text-[12px] text-[#82958E]">아직 등록된 문의가 없어요.</p> : (
                    <ul className="border-t-2 border-[#4B5F59]">
                        {inquiries.slice(0, 5).map((q) => {
                            const open = openInquiry === q.id;
                            const locked = q.secret && !q.mine;
                            return (
                                <li key={q.id} className="border-b border-[#E6E9E8]">
                                    <button type="button" aria-expanded={locked ? undefined : open} onClick={() => (locked ? showToast("비밀글은 작성자만 볼 수 있어요.") : setOpenInquiry(open ? null : q.id))} className="flex w-full items-center gap-2 py-4 text-left">
                                        <span className={cn("shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold", q.answered ? "bg-[#E6F8F5] text-bs-mint" : "bg-[#F1F4F3] text-[#82958E]")}>{q.answered ? "답변 완료" : "답변 대기"}</span>
                                        <span className="min-w-0 flex-1"><span className="block text-[10px] text-[#82958E]">{q.author} · {q.date}</span><span className="mt-1 block truncate text-[13px]">{q.secret && <Lock className="mr-1 inline size-3" />}{q.title}</span></span>
                                        <ChevronDown className={cn("size-4 shrink-0 text-[#82958E]", open && "rotate-180")} />
                                    </button>
                                    {open && <div className="mb-4 rounded-2xl bg-[#F6F5F1] p-4 text-[12px] leading-5">{q.content && <p className="mb-3 whitespace-pre-line break-words">{q.content}</p>}{q.answered ? <><b className="text-bs-mint">베이비샵</b><p className="mt-1">{q.answer}</p></> : "답변을 준비하고 있어요. 조금만 기다려 주세요."}</div>}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Accordion>

            <Accordion id="exchange" title="배송·교환 안내" desc="구매 전 아래 내용을 확인해 주세요.">
                <div className="space-y-3.5">
                    <article className="rounded-3xl bg-[#F6F5F1] px-6 py-6">
                        <h3 className="flex items-center gap-3 text-[15px] font-bold"><Truck className="size-6 text-bs-mint" strokeWidth={1.4} />배송 안내</h3>
                        <ul className="mt-4 space-y-2 pl-9 text-[12px] leading-5 text-[#4B5F59]"><li>무료배송</li><li>주문 확인 후 영업일 기준 1~2일 출고</li><li>제주·도서산간 지역은 추가 비용이 발생할 수 있어요.</li></ul>
                    </article>
                    <article className="rounded-3xl bg-[#F6F5F1] px-6 py-6">
                        <h3 className="flex items-center gap-3 text-[15px] font-bold"><ShoppingBag className="size-6 text-bs-mint" strokeWidth={1.4} />교환·반품 안내</h3>
                        <ul className="mt-4 space-y-2 pl-9 text-[12px] leading-5 text-[#4B5F59]"><li>상품 수령 후 7일 이내 문의해 주세요.</li><li>사용·세탁 전 상품 상태와 구성을 확인해 주세요.</li><li>자세한 절차는 고객센터를 이용해 주세요.</li></ul>
                    </article>
                </div>
            </Accordion>

            <BottomBar>
                <button type="button" aria-label={wished ? "찜 해제" : "찜하기"} aria-pressed={wished} onClick={() => toggleWish(product.id)} className="flex size-[52px] shrink-0 items-center justify-center rounded-full border border-[#E1E9E6]"><Heart className={cn("size-5.5", wished ? "fill-rose-500 text-rose-500" : "text-[#4B5563]")} strokeWidth={1.4} /></button>
                <button type="button" onClick={buy} className="h-[52px] flex-1 rounded-full bg-bs-mint text-[15px] font-bold text-white">{formatPrice(total)} · 구매하기</button>
            </BottomBar>
        </MobileMain>
    );
}
