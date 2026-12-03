"use client";

import { useState } from "react";
import { Heart, Leaf, Shirt } from "lucide-react";
import { Product } from "@/types/shop/shop.type";
import ProductThumb from "../ProductThumb";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

const FEATURE_ICONS = [Heart, Leaf, Shirt];

// 이미지 또는 mp4 한 장(칸)을 그린다
function Media({ src, alt, className }: { src: string; alt: string; className: string }) {
    if (src.endsWith(".mp4")) {
        return <video src={src} aria-label={alt} autoPlay muted loop playsInline preload="metadata" className={className} />;
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} />;
}

export default function DescriptionSection({ product }: { product: Product }) {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [detail, setDetail] = useState<string | null>(null);
    const img = (i: number) => product.images[i] ?? product.images[0];
    const hasPalette = product.options.length >= 2;
    return (
        <div className="space-y-24">
            {/* 1. 인트로 */}
            <div className="px-3">
                <span className="inline-block rounded-full bg-bs-mint px-4 py-1.5 text-[11px] font-bold text-white">NESTEP&apos;S SOFT PICK</span>
                <h2 className="mt-5 text-[32px] font-bold leading-snug text-bs-ink">오늘의 쉼이,<br />조금 더 포근해지도록.</h2>
                <p className="mt-8 text-xs leading-7 text-bs-sub">
                    {product.summary}.<br />하루의 끝에서 가장 편안한 순간을 만들어 드려요.
                </p>
                <ProductThumb
                    emoji={product.emoji} tint={product.tint} src={img(1)} alt={product.name}
                    className="mt-14 aspect-[2.2/1] w-full rounded-[32px] text-[180px]"
                />
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {product.features.map((f, i) => {
                        const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
                        return (
                            <article key={f.title} className="rounded-[32px] border border-black/5 bg-white p-7 transition hover:shadow-md">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-bs-mint">{String(i + 1).padStart(2, "0")}</span>
                                    <Icon className="size-5 text-bs-mint" aria-hidden="true" />
                                </div>
                                <h3 className="mt-6 text-sm font-bold text-bs-ink">{f.title}</h3>
                                <p className="mt-5 text-[11px] leading-6 text-bs-sub">{f.desc}</p>
                            </article>
                        );
                    })}
                </div>
            </div>

            {/* 2. 옐로우 디테일 배너 (좌: 텍스트 / 우: 이미지) */}
            <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-[32px] bg-bs-yellow md:grid-cols-2">
                <div className="flex flex-col justify-center p-10 md:p-16">
                    <p className="text-[11px] font-bold tracking-widest text-bs-ink">THE SMALL DETAILS</p>
                    <h3 className="mt-4 text-2xl font-bold leading-snug text-bs-ink">손끝에 닿는<br />부드러운 디테일</h3>
                    <p className="mt-5 whitespace-pre-line text-xs leading-6 text-bs-ink/60">
                        {detail ?? "은은한 크림 컬러와 섬세한 원단의 결.\n가까이 볼수록 느껴지는 포근함을 만나보세요."}
                    </p>
                    <div className="mt-7 flex gap-3">
                        {["분리형 커버", "숨김 지퍼"].map((t) => (
                            <button
                                key={t} type="button"
                                onClick={() => { setDetail(`${t}: 세탁과 관리를 더 쉽게 만들었어요.`); showToast(`${t} 설명을 확인해 보세요.`); }}
                                className="rounded-full bg-white px-5 py-2 text-[11px] font-bold text-bs-ink transition hover:bg-bs-ink hover:text-white"
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
                <ProductThumb
                    emoji="🧵" tint="#FFFBD1" src={img(2)} alt={`${product.name} 디테일`}
                    className="h-full min-h-72 w-full rounded-3xl text-8xl md:rounded-l-3xl md:rounded-r-3xl"
                />
            </div>

            {/* 3. 컬러 팔레트 (옵션이 2개 이상일 때) */}
            {hasPalette && (
                <div className="px-3">
                    <p className="text-[10px] font-bold tracking-widest text-bs-mint">COLOR PALETTE</p>
                    <h3 className="mt-3 text-2xl font-bold text-bs-ink">우리 집에 어울리는 두 가지 편안함</h3>
                    <p className="mt-4 text-xs text-bs-sub">
                        {product.options.slice(0, 2).map((o) => o.name).join("와 ")}, 취향에 맞게 골라보세요.
                    </p>
                    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                        {product.options.slice(0, 2).map((o, i) => (
                            <figure key={o.name}>
                                <ProductThumb
                                    emoji={product.emoji} tint={o.swatch} src={img(i === 0 ? 1 : 3)} alt={`${product.name} ${o.name}`}
                                    className="aspect-[1.6/1] w-full rounded-3xl text-8xl"
                                />
                                <figcaption className="mt-4 flex items-center gap-2 text-xs font-bold text-bs-ink">
                                    <span className="size-5 rounded-full border border-black/10" style={{ backgroundColor: o.swatch }} aria-hidden="true" />
                                    {o.name}
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </div>
            )}

            {/* 4. 상품 정보 */}
            <div className="px-3">
                <h3 className="text-xl font-bold text-bs-ink">상품 정보</h3>
                <p className="mt-3 mb-8 text-xs text-bs-sub">주문 전 구성과 관리 방법을 확인해 주세요.</p>
                <table className="w-full border-t border-bs-ink text-xs">
                    <tbody>
                        {product.specs.map((s) => (
                            <tr key={s.label} className="border-b border-black/5">
                                <th scope="row" className="w-28 bg-bs-cream px-6 py-5 text-left font-bold text-bs-ink md:w-56">{s.label}</th>
                                <td className="px-6 py-5 text-bs-ink/80 md:pl-16">{s.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 5. 상세 이미지 (assets/product 원본 이미지, 한 장씩 아래로 이어짐) */}
            {product.detailImages.length > 0 && (
                <div className="px-3">
                    <h3 className="text-xl font-bold text-bs-ink">상세 이미지</h3>
                    <div className="mx-auto mt-6 w-full max-w-215 overflow-hidden rounded-3xl bg-white">
                        {product.detailImages.flat().map((src, i) => (
                            <Media key={src} src={src} alt={`${product.name} 상세 설명 ${i + 1}`} className="block h-auto w-full" />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
