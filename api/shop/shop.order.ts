import { getProduct } from "@/api/shop/shop.data";
import { CartItem } from "@/types/shop/shop.type";

export const COUPON = { name: "첫 만남 웰컴 쿠폰", amount: 3000, minPrice: 10000 };
export const MAX_QUANTITY = 10;

export const cartKey = (item: CartItem) => `${item.productId}|${item.option}`;

// 주문 금액 계산 (배송비 무료, 적립은 결제 금액의 1%)
export function summarize(items: CartItem[], useCoupon = false) {
    let original = 0;
    let sale = 0;
    for (const item of items) {
        const product = getProduct(item.productId);
        if (!product) continue;
        original += product.originalPrice * item.quantity;
        sale += product.price * item.quantity;
    }
    const coupon = useCoupon && sale >= COUPON.minPrice ? COUPON.amount : 0;
    const total = sale - coupon;
    return { original, discount: original - sale, coupon, total, point: Math.floor(total / 100) };
}
