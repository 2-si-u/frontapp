"use client";

import { useState } from "react";
import { Heart, Leaf, Shirt } from "lucide-react";
import { Product } from "@/types/shop/shop.type";
import ProductThumb from "../ProductThumb";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { getDetailCopy } from "@/api/shop/shop.detail";
import { cn } from "@/lib/utils";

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
    const copy = getDetailCopy(product);
    const fit = copy.imageFit === "contain" ? "object-contain" : "object-cover";
    const swatches = copy.swatchOnly ? product.options : product.options.slice(0, 2);
    return (
        <div className="space-y-24">
            {/* 1. 인트로 */}
            <div className="px-3">
                <span className="inline-block rounded-full bg-bs-mint px-4 py-1.5 text-[20px] font-bold tracking-widest text-white">{copy.eyebrow}</span>
                <h2 className="mt-5 text-[32px] font-bold leading-snug tracking-tight text-bs-ink">{copy.headline[0]}<br />{copy.headline[1]}</h2>
                <p className="mt-6 whitespace-pre-line text-[20px] leading-7 text-bs-sub">{copy.intro}</p>
                <ProductThumb
                    emoji={product.emoji} tint={product.tint} src={img(1)} alt={product.name}
                    className={cn("mt-12 aspect-[2.2/1] w-full rounded-[32px] border border-black/5 text-[180px]", fit)}
                />
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {product.features.map((f, i) => {
                        const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
                        return (
                            <article key={f.title} className="rounded-[32px] border border-black/5 bg-white p-7 transition hover:shadow-md">
                                <div className="flex items-center justify-between">
                                    <span className="text-[20px] font-bold text-bs-mint">{String(i + 1).padStart(2, "0")}</span>
                                    <span className="flex size-10 items-center justify-center rounded-full bg-bs-mint-soft"><Icon className="size-5 text-bs-mint" aria-hidden="true" /></span>
                                </div>
                                <h3 className="mt-6 text-[20px] font-bold text-bs-ink">{f.title}</h3>
                                <p className="mt-3 break-keep text-[20px] leading-6 text-bs-sub">{f.desc}</p>
                            </article>
                        );
                    })}
                </div>
            </div>

            {/* 2. 옐로우 디테일 배너 (좌: 텍스트 / 우: 이미지) */}
            <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-[32px] bg-[#FFF6C2] md:grid-cols-2">
                <div className="flex flex-col justify-center p-10 md:p-16">
                    <p className="text-[20px] font-bold tracking-widest text-bs-ink">{copy.bannerEyebrow}</p>
                    <h3 className="mt-4 text-2xl font-bold leading-snug text-bs-ink">{copy.bannerTitle[0]}<br />{copy.bannerTitle[1]}</h3>
                    <p aria-live="polite" className="mt-5 min-h-14 whitespace-pre-line break-keep text-[20px] leading-7 text-bs-ink/70">
                        {detail ?? copy.bannerDesc}
                    </p>
                    <div className="mt-7 flex flex-wrap gap-2.5">
                        {copy.points.map((p) => (
                            <button
                                key={p.label} type="button"
                                onClick={() => { setDetail(`${p.label}: ${p.desc}`); showToast(`${p.label} 설명을 확인해 보세요.`); }}
                                className="rounded-full bg-white px-5 py-2.5 text-[20px] font-bold text-bs-ink transition hover:bg-bs-ink hover:text-white"
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>
                <ProductThumb
                    emoji="🧵" tint="#FFFBD1" src={img(2)} alt={`${product.name} 디테일`}
                    className={cn("h-full min-h-72 w-full text-8xl", fit)}
                />
            </div>

            {/* 3. 컬러 팔레트 (옵션이 2개 이상일 때) */}
            {hasPalette && (
                <div className="px-3">
                    <p className="text-[20px] font-bold tracking-widest text-bs-mint">COLOR PALETTE</p>
                    <h3 className="mt-3 text-2xl font-bold text-bs-ink">{copy.paletteTitle}</h3>
                    <p className="mt-4 text-[20px] text-bs-sub">
                        {swatches.map((o) => o.name).join(" · ")}, 취향에 맞게 골라보세요.
                    </p>
                    <div className={cn("mt-8 grid grid-cols-1 gap-6", copy.swatchOnly ? "sm:grid-cols-3" : "md:grid-cols-2")}>
                        {swatches.map((o, i) => (
                            <figure key={o.name}>
                                {copy.swatchOnly ? (
                                    <div className="aspect-[2.6/1] w-full rounded-3xl border border-black/5" style={{ backgroundColor: o.swatch }} aria-hidden="true" />
                                ) : (
                                    <ProductThumb
                                        emoji={product.emoji} tint={o.swatch} src={img(i === 0 ? 1 : 3)} alt={`${product.name} ${o.name}`}
                                        className="aspect-[1.6/1] w-full rounded-3xl text-8xl"
                                    />
                                )}
                                <figcaption className="mt-4 flex items-center gap-2 text-[20px] font-bold text-bs-ink">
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
                <h3 className="text-[22px] font-bold tracking-tight text-bs-ink">상품 정보</h3>
                <p className="mt-3 mb-8 text-[20px] text-bs-sub">주문 전 구성과 관리 방법을 확인해 주세요.</p>
                <div className="overflow-hidden rounded-2xl border border-black/10">
                <table className="w-full text-[20px] leading-6">
                        <tbody>
                            {product.specs.map((s) => (
                                <tr key={s.label} className="border-b border-black/5 last:border-b-0">
                                    <th scope="row" className="w-28 bg-bs-cream px-6 py-5 text-left align-top font-bold text-bs-ink md:w-56">{s.label}</th>
                                    <td className="break-keep px-6 py-5 text-bs-ink/80 md:px-10">{s.value}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 5. 상세 이미지 (assets/product 원본 이미지, 한 장씩 아래로 이어짐) */}
            {product.detailImages.length > 0 && (
                <div className="px-3">
                    <h3 className="text-[22px] font-bold tracking-tight text-bs-ink">상세 이미지</h3>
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
