import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const QUICK = [
    { href: "/shop/like", icon: "quick-1", title: "좋아요", desc: "마음에 담아둔 상품" },
    { href: "/shop/order-history", icon: "quick-2", title: "주문 내역", desc: "주문과 배송 확인" },
    { href: "/shop/coupon", icon: "quick-3", title: "쿠폰", desc: "나를 위한 쇼핑 혜택" },
    { href: "/shop/customer-service", icon: "quick-4", title: "고객센터", desc: "도움이 필요할 때" },
];

// 좋아요·주문 내역·쿠폰·고객센터 바로가기 상자 (장바구니와 전체 카테고리에서 함께 쓴다)
// compact: 장바구니 화면용 (작은 아이콘, 고객센터 상자 없이 3개)
export default function QuickLinks({ className, compact = false }: { className?: string; compact?: boolean }) {
    return (
        <nav aria-label="바로가기" className={cn("grid grid-cols-1 gap-8 sm:grid-cols-2", compact ? "lg:grid-cols-3" : "lg:grid-cols-4", className)}>
            {QUICK.filter((q) => !compact || q.href !== "/shop/customer-service").map(({ href, icon, title, desc }) => (
                <Link key={href} href={href} className="flex items-center gap-4 rounded-3xl border border-black/5 bg-white px-4.5 py-4.5 transition hover:shadow-md">
                    {/* category.png 시안에서 잘라낸 아이콘 */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/assets/images/shop/icon/${icon}.png`} alt="" className={cn("shrink-0", compact ? "size-12" : "size-16.5")} />
                    <span className="flex-1">
                        <span className={cn("block font-bold text-[#284C45]", "text-[20px]")}>{title}</span>
                        <span className={cn("mt-1 block text-bs-sub", "text-[20px]")}>{desc}</span>
                    </span>
                    <ChevronRight className="size-4 text-bs-sub" />
                </Link>
            ))}
        </nav>
    );
}
