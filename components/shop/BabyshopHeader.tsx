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

    const subPage = SUB_PAGES[pathname.split("/")[2] ?? ""];
    const detailId = Number(pathname.split("/")[2]);
    const product = detailId ? getProduct(detailId) : undefined;

    // 하위 페이지(전체 카테고리·좋아요·주문 내역·쿠폰·고객센터)는 시안처럼 이동 경로만 보여준다.
    if (subPage) {
        const isHelp = pathname.endsWith("/customer-service");
        const sep = isHelp ? "/" : "›";
        return (
            <header className={`mx-auto w-full pt-14 ${isHelp ? "max-w-7xl px-8" : "max-w-desktop-n"}`}>
                <nav className="flex items-center gap-1.5 text-[10px] text-[#979E9B]" aria-label="breadcrumb">
                    <Link href="/shop" className="hover:text-bs-mint">홈</Link>
                    <span aria-hidden="true">{sep}</span>
                    <Link href="/shop" className="hover:text-bs-mint">베이비샵</Link>
                    {/* 주문 내역 시안은 베이비샵까지만 표시한다 */}
                    {!pathname.endsWith("/order-history") && (
                        <>
                            <span aria-hidden="true">{sep}</span>
                            <span aria-current="page">{subPage}</span>
                        </>
                    )}
                </nav>
            </header>
        );
    }

    return (
        <header className={`mx-auto w-full ${product ? "max-w-7xl px-8 pb-10 pt-14" : "pb-9 pt-14"}`}>
            <div className={`flex items-center justify-between ${product ? "mb-8" : "mb-14"}`}>
                <nav className="flex items-center gap-2 text-[11px] text-bs-sub" aria-label="breadcrumb">
                    <Link href="/shop" className="hover:text-bs-mint">홈</Link>
                    <span>/</span>
                    <Link href="/shop" className="hover:text-bs-mint">베이비샵</Link>
                </nav>
                <div className="mr-5 flex items-center gap-7 text-bs-ink">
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
            <div className="flex items-center justify-between gap-4">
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
        </header>
    );
}
