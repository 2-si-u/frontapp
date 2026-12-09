"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Headphones, Search } from "lucide-react";
import { CATEGORIES } from "@/api/shop/shop.data";
import { CategoryKey } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import SubPageShell from "./SubPageShell";
import { cn } from "@/lib/utils";

const QUICK = [
    { href: "/shop/like", icon: "quick-1", title: "좋아요", desc: "마음에 담아둔 상품" },
    { href: "/shop/order-history", icon: "quick-2", title: "주문 내역", desc: "주문과 배송 확인" },
    { href: "/shop/coupon", icon: "quick-3", title: "쿠폰", desc: "나를 위한 쇼핑 혜택" },
    { href: "/shop/customer-service", icon: "quick-4", title: "고객센터", desc: "도움이 필요할 때" },
];

export default function CategoryPage() {
    const router = useRouter();
    const setQuery = useBabyshopStore((s) => s.setQuery);
    const setCategory = useBabyshopStore((s) => s.setCategory);
    const showToast = useBabyshopStore((s) => s.showToast);
    const [keyword, setKeyword] = useState("");

    const search = (e: FormEvent) => {
        e.preventDefault();
        if (!keyword.trim()) { showToast("검색어를 입력해 주세요."); return; }
        setQuery(keyword.trim());
        router.push("/shop#products");
    };

    // 스토어에 담아 홈의 카테고리 탭에 반영한다.
    const pick = (key: CategoryKey) => {
        setQuery("");
        setCategory(key);
        router.push("/shop#products");
    };

    return (
        <SubPageShell title="전체 카테고리" desc="엄마와 아기에게 필요한 모든 준비를 찾아보세요.">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {QUICK.map(({ href, icon, title, desc }) => (
                    <Link key={href} href={href} className="flex items-center gap-4 rounded-3xl border border-black/5 bg-white px-4.5 py-4.5 transition hover:shadow-md">
                        {/* category.png 시안에서 잘라낸 아이콘 */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/assets/images/shop/icon/${icon}.png`} alt="" className="size-16.5 shrink-0" />
                        <span className="flex-1">
                            <span className="block text-[20px] font-bold text-[#284C45]">{title}</span>
                            <span className="mt-1 block text-[20px] text-bs-sub">{desc}</span>
                        </span>
                        <ChevronRight className="size-4 text-bs-sub" />
                    </Link>
                ))}
            </div>

            <form role="search" onSubmit={search} className="mt-9 flex items-center gap-5 rounded-2xl bg-[#F5F7F7] py-2.5 pl-6 pr-5">
                <Search className="size-5 text-bs-sub" />
                <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="어떤 상품을 찾으세요?" aria-label="상품 검색"
                    className="h-11 flex-1 bg-transparent text-[20px] outline-none placeholder:text-bs-sub" />
                <button type="submit" className="rounded-full bg-bs-mint w-37 py-3.5 text-[20px] font-bold text-white transition hover:brightness-95">검색</button>
            </form>

            <div className="mt-12 flex items-end justify-between">
                <h2 className="text-xl font-bold text-[#284C45]">필요한 준비를 찾아보세요</h2>
                <span className="text-[20px] text-bs-sub">전체 {CATEGORIES.length}개 카테고리</span>
            </div>
            <ul className="mt-8 grid grid-cols-1 gap-x-11.5 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
                {CATEGORIES.map((c, i) => (
                    <li key={c.key}>
                        <button type="button" onClick={() => pick(c.key)}
                            className="flex w-full items-center gap-7 rounded-3xl border border-black/5 bg-white px-6 py-6.25 text-left transition hover:shadow-md">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/assets/images/shop/icon/menu-${i + 1}.png`} alt="" className="size-21 shrink-0" />
                            <span className={cn("flex-1 text-[20px] font-bold", i === 0 ? "text-bs-mint" : "text-[#284C45]")}>{c.label}</span>
                            <ChevronRight className="size-4 text-bs-sub" />
                        </button>
                    </li>
                ))}
            </ul>

            <div className="mt-20 flex items-center gap-6 rounded-2xl bg-[#F3F7F6] px-7 py-6">
                <Headphones className="size-9 shrink-0 text-bs-mint" strokeWidth={1.8} />
                <div className="flex-1">
                    <p className="text-[20px] font-bold text-[#284C45]">궁금하신점이 있으신가요?</p>
                    <p className="mt-1 text-[20px] text-bs-sub">고객센터에 문의해 주세요. 필요한 준비를 함께 찾아드릴게요.</p>
                </div>
                <Link href="/shop/customer-service" className="rounded-full border border-black/5 bg-white px-8 py-3 text-[20px] font-bold text-[#284C45] transition hover:bg-bs-mint hover:text-white">고객센터 바로가기</Link>
            </div>
        </SubPageShell>
    );
}
