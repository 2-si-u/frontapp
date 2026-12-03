"use client";

import { ArrowRight } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

export default function EventCards() {
    const showToast = useBabyshopStore((s) => s.showToast);
    return (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
            <article className="flex items-center justify-between min-h-72 rounded-3xl bg-bs-yellow px-14 py-8">
                <div>
                    <p className="text-[10px] font-bold tracking-widest text-bs-ink/60">HELLO, LITTLE ONE</p>
                    <h3 className="mt-2 text-xl font-bold leading-snug text-bs-ink">처음이라 더 설레는<br />출산 준비 리스트</h3>
                    <button type="button" onClick={() => showToast("출산 준비 리스트는 준비 중이에요.")} className="mt-5 flex items-center gap-2 text-xs font-bold text-bs-ink">
                        차근차근 준비하기 <ArrowRight className="size-3.5" />
                    </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/images/shop/present.png" alt="" className="size-24 shrink-0 rounded-2xl bg-white object-cover" />
            </article>
            <article className="flex items-center justify-between min-h-72 rounded-3xl bg-bs-purple px-14 py-8 text-white">
                <div>
                    <p className="text-[10px] font-bold tracking-widest opacity-70">A GIFT FULL OF LOVE</p>
                    <h3 className="mt-2 text-xl font-bold leading-snug">작은 마음을 담은<br />첫 번째 선물</h3>
                    <button type="button" onClick={() => showToast("선물 세트 카테고리로 이동했어요.")} className="mt-5 flex items-center gap-2 text-xs font-bold">
                        선물 아이템 만나기 <ArrowRight className="size-3.5" />
                    </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/images/shop/list.png" alt="" className="size-24 shrink-0 rounded-2xl bg-white object-cover" />
            </article>
        </section>
    );
}
