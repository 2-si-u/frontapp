
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, User } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { getProduct } from "@/api/shop/shop.data";

// 하위 페이지 경로별 이동 경로 문구
const SUB_PAGES: Record<string, string> = {
    category: "전체 카테고리",
    like: "좋아요",
    "order-history": "주문 내역",
    coupon: "쿠폰",
    "customer-service": "고객센터",
    cart: "장바구니",
    "order-form": "주문서 작성",
    "order-complete": "주문 완료",
};

export default function BabyshopHeader() {
    const router = useRouter();
    const pathname = usePathname();
    const cartCount = useBabyshopStore((s) => s.cart.reduce((sum, c) => sum + c.quantity, 0));
    const query = useBabyshopStore((s) => s.query);
    const setQuery = useBabyshopStore((s) => s.setQuery);

    const segment = pathname.split("/")[2] ?? "";
    const subPage = SUB_PAGES[segment];
    // 리뷰·상품 문의 작성 화면은 "홈 / 베이비샵"만 두고, 좁은 본문에 맞춰 들인다.
    const isWrite = segment === "review" || segment === "inquiry";
    const detailId = Number(pathname.split("/")[2]);
    const product = detailId ? getProduct(detailId) : undefined;

    const isHelp = pathname.endsWith("/customer-service");
    const sep = subPage && !isHelp ? "›" : "/";
    // 상품 상세·고객센터는 본문 폭이 좁아, 이동 경로와 제목만 본문에 맞춰 안쪽으로 들인다.
    const inset = Boolean(product) || isHelp;

    return (
        <header className={`mx-auto w-full max-w-desktop-n pt-14 ${subPage || isWrite ? "" : product ? "pb-10" : "pb-9"}`}>
            {/* 장바구니·사용자 아이콘이 모든 베이비샵 화면에서 같은 위치에 오도록 이 줄의 폭과 높이는 고정한다. */}
            <div className="flex h-5 items-center justify-between">
                <nav className={`flex items-center gap-3 text-sm text-[#84918D] ${isWrite ? "pl-35" : inset ? "pl-13" : ""}`} aria-label="breadcrumb">
                    <Link href="/shop" className="hover:text-bs-mint">홈</Link>
                    <span aria-hidden="true">{sep}</span>
                    <Link href="/shop" className="hover:text-bs-mint">베이비샵</Link>
                    {/* 주문 내역 시안은 베이비샵까지만 표시한다 */}
                    {subPage && !pathname.endsWith("/order-history") && (
                        <>
                            <span aria-hidden="true">{sep}</span>
                            <span aria-current="page">{subPage}</span>
                        </>
                    )}
                </nav>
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
            {!subPage && !isWrite && (
                <div className={`flex items-center justify-between gap-4 ${product ? "mt-9.5 px-13" : "mt-15.5"}`}>
                    <Link href="/shop" className={`text-2xl font-bold ${product ? "text-[#8B9996]" : "text-bs-ink"}`}>베이비샵</Link>
                    <form
                        role="search"
                        onSubmit={(e) => { e.preventDefault(); router.push("/shop#products"); }}
                        className="flex w-72 items-center gap-2 rounded-full bg-bs-cream px-4 py-2.5"
                    >
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="엄마와 아기를 위한 상품 찾기"
                            aria-label="상품 검색"
                            className="w-full bg-transparent text-xs outline-none placeholder:text-bs-sub"
                        />
                        <button type="submit" aria-label="검색"><Search className="size-4 text-bs-ink" /></button>
                    </form>
                </div>
            )}
        </header>
    );
}
