"use client";

import { ClipboardList, ArrowRight } from "lucide-react";
import MintBanner from "../MintBanner";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

export default function WeekBanner() {
    const showToast = useBabyshopStore((s) => s.showToast);
    return (
        <MintBanner className="flex items-center justify-between gap-4 py-14">
            <div className="flex items-center gap-4">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-bs-yellow text-bs-ink">
                    <ClipboardList className="size-5" />
                </span>
                <div>
                    <p className="text-[20px] font-bold">지금은 28주차, 설레는 준비를 시작할 때</p>
                    <p className="mt-1 text-[20px] opacity-80">우리 아기를 만날 날을 생각하며, 필요한 준비물을 하나씩 살펴보세요.</p>
                </div>
            </div>
            <button
                type="button"
                onClick={() => showToast("나의 준비 목록은 곧 만나볼 수 있어요.")}
                className="flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-[20px] font-bold text-bs-ink transition hover:bg-bs-yellow"
            >
                나의 준비 목록 보기 <ArrowRight className="size-4" />
            </button>
        </MintBanner>
    );
}
