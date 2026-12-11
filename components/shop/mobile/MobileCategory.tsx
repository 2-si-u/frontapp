"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";
import { CATEGORIES } from "@/api/shop/shop.data";
import { CategoryKey } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { MobileBar, MobileMain } from "./MobileShell";

const QUICK = [
    { href: "/shop/like", icon: "quick-1", title: "좋아요" },
    { href: "/shop/order-history", icon: "quick-2", title: "주문 내역" },
    { href: "/shop/coupon", icon: "quick-3", title: "쿠폰" },
    { href: "/shop/customer-service", icon: "quick-4", title: "고객센터" },
];

// 전체 카테고리 (mobile/[category]).png 시안)
export default function MobileCategory() {
    const router = useRouter();
    const setQuery = useBabyshopStore((s) => s.setQuery);
    const setCategory = useBabyshopStore((s) => s.setCategory);
    const selectMenu = useBabyshopStore((s) => s.selectMenu);
    const showToast = useBabyshopStore((s) => s.showToast);
    const [keyword, setKeyword] = useState("");

    const search = (e: FormEvent) => {
        e.preventDefault();
        if (!keyword.trim()) { showToast("검색어를 입력해 주세요."); return; }
        setCategory("all");
        setQuery(keyword.trim());
        router.push("/shop#m-filter");
    };

    // 고른 분류는 홈의 카테고리 메뉴에 반영한다.
    const pick = (key: CategoryKey) => {
        setQuery("");
        setCategory("all");
        selectMenu(key);
        router.push("/shop#m-top");
    };

    return (
        <MobileMain>
            <MobileBar title="전체 카테고리" />
            <nav aria-label="바로가기" className="grid grid-cols-4 gap-2 border-b-8 border-[#F4F7F5] px-4 pb-5 pt-6">
                {QUICK.map(({ href, icon, title }) => (
                    <Link key={href} href={href} className="flex flex-col items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/assets/images/shop/icon/${icon}.png`} alt="" className="size-12" />
                        <span className="text-[11px] text-[#4B5F59]">{title}</span>
                    </Link>
                ))}
            </nav>

            <section className="px-5 pt-8">
                <h2 className="text-[19px] font-bold">필요한 준비를 찾아보세요</h2>
                <form role="search" onSubmit={search} className="mt-5">
                    <label className="flex h-12 items-center gap-3 rounded-2xl bg-[#F4F7F5] px-4">
                        <Search className="size-5 shrink-0 text-[#6B7C77]" strokeWidth={1.5} aria-hidden="true" />
                        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="어떤 상품을 찾으세요?" aria-label="상품 검색"
                            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#7B8A86]" />
                    </label>
                </form>
                <div className="mt-8 grid grid-cols-4 gap-y-5">
                    {CATEGORIES.map((c, i) => (
                        <button key={c.key} type="button" onClick={() => pick(c.key)} className="flex flex-col items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/assets/images/shop/icon/menu-${i + 1}.png`} alt="" className="size-[60px]" />
                            <span className="text-[11px] text-[#6B7C77]">{c.label}</span>
                        </button>
                    ))}
                </div>
                <Link href="/shop/customer-service" className="mt-9 flex items-center justify-between rounded-2xl bg-[#E6F8F5] px-5 py-5">
                    <span>
                        <span className="block text-[14px] font-bold text-bs-mint">찾는 상품이 없으신가요?</span>
                        <span className="mt-1 block text-[11px] font-bold text-bs-mint">고객센터에 문의해 주세요.</span>
                    </span>
                    <ChevronRight className="size-5 text-bs-mint" />
                </Link>
            </section>
        </MobileMain>
    );
}
