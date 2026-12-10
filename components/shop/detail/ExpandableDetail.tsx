"use client";

import { ReactNode, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

// 상품 상세를 처음에는 일부(COLLAPSED_HEIGHT)만 보여주고, 더보기를 누르면 전부 펼친다
const COLLAPSED_HEIGHT = 1000;

export default function ExpandableDetail({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);

    // 접을 때는 펼쳐진 긴 화면에 남지 않도록 상품 상세 맨 위로 되돌린다
    const toggle = () => {
        if (open) document.getElementById("sec-desc")?.scrollIntoView({ behavior: "instant", block: "start" });
        setOpen(!open);
    };

    return (
        <div>
            <div className="relative overflow-hidden" style={open ? undefined : { maxHeight: COLLAPSED_HEIGHT }}>
                {children}
                {!open && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-white/0 to-white" />}
            </div>
            <div className={cn("flex justify-center", open ? "mt-12" : "relative -mt-6")}>
                <button
                    type="button" aria-expanded={open} onClick={toggle}
                    className="flex h-10 w-full max-w-56 items-center justify-center gap-1.5 rounded-full border border-bs-mint bg-white text-[13px] font-bold text-bs-mint shadow-[0_5px_14px_rgba(0,0,0,0.09)] transition hover:bg-bs-mint hover:text-white"
                >
                    {open ? "상품 상세 접기" : "상품 상세 더보기"}
                    {open ? <ChevronUp className="size-4" aria-hidden="true" /> : <ChevronDown className="size-4" aria-hidden="true" />}
                </button>
            </div>
        </div>
    );
}
