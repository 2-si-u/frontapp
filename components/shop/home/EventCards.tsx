"use client";

import { ArrowRight } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

export default function EventCards() {
    const showToast = useBabyshopStore((s) => s.showToast);
    return (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7.25">
            <article className="flex min-h-71.75 items-center justify-between gap-4 rounded-[28px] bg-[#FFEC6A] py-8 pl-8 pr-6 text-[#234239] lg:pl-14 lg:pr-9.25">
                <div>
                    <p className="text-[20px] leading-4.5 text-black">HELLO, LITTLE ONE</p>
                    <h3 className="mt-4 text-xl font-bold leading-8 lg:text-[26px] lg:leading-10">처음이라 더 설레는<br />출산 준비 리스트</h3>
                    <button type="button" onClick={() => showToast("출산 준비 리스트는 준비 중이에요.")} className="mt-9 flex items-center gap-4 text-[20px] font-bold lg:gap-9">
                        차근차근 준비하기 <ArrowRight className="size-4.5" />
                    </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/images/shop/present.png" alt="" className="h-24 w-26.5 shrink-0 rounded-[18px] bg-white object-cover lg:h-38 lg:w-42" />
            </article>
            <article className="flex min-h-71.75 items-center justify-between gap-4 rounded-[28px] bg-[#7359D9] py-8 pl-8 pr-6 text-white lg:pl-14 lg:pr-9.25">
                <div>
                    <p className="text-[20px] font-bold leading-4.5">A GIFT FULL OF LOVE</p>
                    <h3 className="mt-4 text-xl font-bold leading-8 lg:text-[26px] lg:leading-10">작은 마음을 담은<br />첫 번째 선물</h3>
                    <button type="button" onClick={() => showToast("선물 세트 카테고리로 이동했어요.")} className="mt-9 flex items-center gap-4 text-[20px] font-bold lg:gap-9">
                        선물 아이템 만나기 <ArrowRight className="size-4.5" />
                    </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/images/shop/list.png" alt="" className="h-24 w-26.5 shrink-0 rounded-[18px] bg-white object-cover lg:h-38 lg:w-42" />
            </article>
        </section>
    );
}
