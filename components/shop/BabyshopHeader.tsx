
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, User } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { getProduct } from "@/api/shop/shop.data";

// 본문에 자체 제목이 있는 하위 페이지
const SUB_PAGES = ["category", "like", "order-history", "coupon", "customer-service", "cart", "order-form", "payment", "order-complete"];

export default function BabyshopHeader() {
    const router = useRouter();
    const pathname = usePathname();
    const cartCount = useBabyshopStore((s) => s.cart.reduce((sum, c) => sum + c.quantity, 0));
    const query = useBabyshopStore((s) => s.query);
    const setQuery = useBabyshopStore((s) => s.setQuery);

    const segment = pathname.split("/")[2] ?? "";
    const isSubPage = SUB_PAGES.includes(segment);
    // 리뷰·상품 문의 작성 화면도 제목·검색 줄을 두지 않는다.
    const isWrite = segment === "review" || segment === "inquiry";
    const detailId = Number(pathname.split("/")[2]);
    const product = detailId ? getProduct(detailId) : undefined;

    return (
        // 아이콘 줄은 공통 이동 경로(UserBreadcrumb)와 같은 높이에 오도록 한 줄 올린다.
        <header className={`mx-auto -mt-5 w-full max-w-desktop-n ${isSubPage || isWrite ? "" : product ? "pb-10" : "pb-9"}`}>
            {/* 장바구니·사용자 아이콘이 모든 베이비샵 화면에서 같은 위치에 오도록 이 줄의 폭과 높이는 고정한다. */}
            <div className="flex h-5 items-center justify-end">
                <div className="mr-5 flex items-center gap-11 text-[#2B2B2B]">
                    <button type="button" aria-label="장바구니" onClick={() => router.push("/shop/cart")} className="relative transition-colors hover:text-primary">
                        <ShoppingBag className="size-6.5" />
                        {cartCount > 0 && (
                            <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-bs-mint text-[10px] font-bold text-white">{cartCount}</span>
                        )}
                    </button>
                    <button type="button" aria-label="전체 카테고리" onClick={() => router.push("/shop/category")} className="transition-colors hover:text-primary">
                        <User className="size-6.5" />
                    </button>
                </div>
            </div>
            {/* 하위 페이지는 본문에 자체 제목이 있어 제목·검색 줄을 두지 않는다. */}
            {!isSubPage && !isWrite && (
                <div className={`flex items-center justify-between gap-4 ${product ? "mt-9.5 px-13" : "mt-[26px]"}`}>
                    <Link href="/shop" className={product ? "text-2xl font-bold text-[#8B9996]" : "text-[48px] leading-[1.4] font-extrabold tracking-tight text-bs-ink"}>베이비샵</Link>
                    <form
                        role="search"
                        onSubmit={(e) => { e.preventDefault(); router.push("/shop#products"); }}
                        className="flex h-14 w-72 items-center gap-9 rounded-[18px] border border-[#EEF3F0] bg-white px-6.75 md:w-127"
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
                </div>
            )}
        </header>
    );
}
