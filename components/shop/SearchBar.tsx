"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { cn } from "@/lib/utils";

export default function SearchBar({ className }: { className?: string }) {
    const router = useRouter();
    const query = useBabyshopStore((s) => s.query);
    const setQuery = useBabyshopStore((s) => s.setQuery);

    return (
        <form
            role="search"
            onSubmit={(e) => { e.preventDefault(); router.push("/shop#products"); }}
            className={cn("flex h-14 items-center gap-9 rounded-[18px] border border-[#EEF3F0] bg-white px-6.75", className)}
        >
            <button type="submit" aria-label="검색" className="shrink-0"><Search className="size-5.5 text-[#97A7A0]" strokeWidth={1.5} /></button>
            <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="엄마와 아기를 위한 상품 찾기"
                aria-label="상품 검색"
                className="w-full bg-transparent text-[18px] text-bs-ink outline-none placeholder:text-[#84928D]"
            />
        </form>
    );
}
