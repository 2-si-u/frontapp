"use client";

import { ArrowRight } from "lucide-react";

export default function Hero() {
    return (
        <section className="relative mb-21.25">
            {/* 노란 배경: 가장자리가 거친 질감이 되도록 잡음 필터를 적용한다 (글자·이미지에는 적용하지 않음) */}
            <svg aria-hidden="true" className="absolute size-0">
                <filter id="bs-rough" x="-2%" y="-6%" width="104%" height="112%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" />
                </filter>
            </svg>
            <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-[calc(100vw-1.5rem)] -translate-x-1/2 bg-bs-yellow [filter:url(#bs-rough)]" />
            <div className="relative flex items-center justify-between gap-8 py-16 md:min-h-138.75">
                <div>
                    <span className="inline-block rounded-full bg-white px-4 py-1 text-[20px] font-bold tracking-widest text-bs-mint">FOR MOM &amp; LITTLE ONE</span>
                    <h1 className="mt-5 text-4xl font-bold leading-tight text-bs-ink md:text-[40px]">
                        엄마의 오늘과<br />아기의 첫날을 위해
                    </h1>
                    <p className="mt-4 text-[20px] leading-relaxed text-bs-ink/60">
                        설레는 첫 만남, 작은 준비부터 함께해요.<br />매일에 꼭 필요한 아이템을 한곳에 모았어요.
                    </p>
                    <button
                        type="button"
                        onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
                        className="mt-7 flex items-center gap-3 rounded-full bg-bs-mint px-8 py-3.5 text-[20px] font-bold text-white transition hover:brightness-95"
                    >
                        우리 아기 준비하러 가기 <ArrowRight className="size-4" />
                    </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/images/shop/hero.png" alt="출산 준비물 바구니와 함께 앉아 있는 임산부" className="hidden h-100 w-auto md:block" />
            </div>
        </section>
    );
}
