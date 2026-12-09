import { Order } from "@/types/shop/shop.type";
import { getProduct } from "./shop.data";

export type OrderStatus = "waiting" | "preparing" | "shipping" | "delivered" | "confirmed";

export interface HistoryOrder {
    order: Order;
    status: OrderStatus;
    // 상태 아래에 보여줄 안내 문구
    note: string;
}

const SAMPLE_SHIPPING = { name: "김서연", phone: "010-0000-0000", address: "(우편번호) 서울시 ○○구 ○○로 123 · ○○아파트 101동 1001호", request: "문 앞에 놓아주세요" };

const sample = (number: string, productId: number, option: string): Order => {
    const total = getProduct(productId)!.price;
    return { number, items: [{ productId, option, quantity: 1 }], shipping: SAMPLE_SHIPPING, total, point: Math.floor(total / 100), payment: "신용·체크카드 / 일시불" };
};

// 목업: order-history.png 시안의 예시 주문 2건 (상품·금액은 실제 상품 데이터)
export const SAMPLE_ORDERS: HistoryOrder[] = [
    { order: sample("N202611250001", 1, "크림 아이보리"), status: "shipping", note: "상품이 고객님께 가고 있어요." },
    { order: sample("N202611180002", 12, "기본"), status: "delivered", note: "2026년 11월 20일 도착" },
];

// 결제를 마친 주문의 상태 (배송 서버가 없어 결제 직후 상태에 머문다)
export const toHistory = (order: Order): HistoryOrder =>
    order.payment.includes("입금 대기")
        ? { order, status: "waiting", note: "입금이 확인되면 상품을 준비해요." }
        : { order, status: "preparing", note: "출고를 준비하고 있어요." };

// 주문번호의 날짜 8자리 → YYYY-MM-DD
export const orderDate = (number: string) => number.replace(/\D/g, "").slice(0, 8).replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3");
