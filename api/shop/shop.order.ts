import { getProduct } from "@/api/shop/shop.data";
import { CartItem } from "@/types/shop/shop.type";

export const COUPON = { name: "첫 만남 웰컴 쿠폰", amount: 3000, minPrice: 10000 };
// 확인용 쿠폰: 전액 무료이고, 써도 없어지지 않습니다. 배포 전에는 지우세요.
export const FREE_COUPON = { name: "확인용 전액 무료 쿠폰" };
export type CouponKey = "welcome" | "mom" | "sleep" | "outing" | "gift" | "free";
// 할인 쿠폰. id 는 쿠폰 화면의 쿠폰 번호와 같다. 웰컴 쿠폰은 기본 지급이고, 나머지는 쿠폰 화면에서 받아야 쓸 수 있다.
export const COUPONS: { key: CouponKey; id: number; name: string; amount: number; minPrice: number }[] = [
    { key: "welcome", id: 1, ...COUPON },
    { key: "mom", id: 2, name: "엄마 케어 준비 쿠폰", amount: 4000, minPrice: 50000 },
    { key: "sleep", id: 3, name: "수면·침구 포근 쿠폰", amount: 5000, minPrice: 70000 },
    { key: "outing", id: 4, name: "외출·놀이 준비 쿠폰", amount: 2000, minPrice: 30000 },
    { key: "gift", id: 5, name: "선물 세트 마음 쿠폰", amount: 6000, minPrice: 80000 },
];
export const usableCoupons = (ownedIds: number[]) => COUPONS.filter((c) => c.key === "welcome" || ownedIds.includes(c.id));
export const MAX_QUANTITY = 10;

export const cartKey = (item: CartItem) => `${item.productId}|${item.option}`;

// 주문 금액 계산 (배송비 무료, 적립은 결제 금액의 1%)
export function summarize(items: CartItem[], couponKey: CouponKey | null = null) {
    let original = 0;
    let sale = 0;
    for (const item of items) {
        const product = getProduct(item.productId);
        if (!product) continue;
        original += product.originalPrice * item.quantity;
        sale += product.price * item.quantity;
    }
    const picked = COUPONS.find((c) => c.key === couponKey);
    const coupon = couponKey === "free" ? sale : picked && sale >= picked.minPrice ? picked.amount : 0;
    const total = sale - coupon;
    return { original, discount: original - sale, coupon, total, point: Math.floor(total / 100) };
}
