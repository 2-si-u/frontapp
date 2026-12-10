import { create } from "zustand";
import { combine, createJSONStorage, persist } from "zustand/middleware";
import { CartItem, CategoryKey, Order, ShippingInfo } from "@/types/shop/shop.type";
import { cartKey, CouponKey, MAX_QUANTITY } from "@/api/shop/shop.order";

const toToast = (message: string) => ({ id: Date.now(), message });

const useBabyshopStore = create(
    persist(
        combine(
            {
                cart: [] as CartItem[],
                wishlist: [] as number[],
                query: "",
                category: "all" as CategoryKey,
                // 메인 상단 메뉴에서 고른 분류. "all" 이면 기본 메인 화면
                menu: "all" as CategoryKey,
                toast: null as { id: number; message: string } | null,
                couponKey: null as CouponKey | null,
                // 쿠폰 화면에서 받은 쿠폰 번호
                ownedCoupons: [] as number[],
                // 주문서에 올라간 상품
                checkout: [] as CartItem[],
                order: null as Order | null,
                // 주문서에서 결제 페이지로 넘기는 값
                pendingPayment: null as { method: string; deposit: boolean; shipping: ShippingInfo } | null,
                // 결제를 마친 주문 (최신순)
                orders: [] as Order[],
                // 구매 확정한 주문번호
                confirmed: [] as string[],
                // 저장된 장바구니를 불러왔는지 여부
                hydrated: false,
            },
            (set) => ({
                setQuery: (query: string) => set({ query }),
                setCategory: (category: CategoryKey) => set({ category }),
                // 상단 메뉴는 아래 "취향대로 골라보세요"의 검색어·필터와 따로 움직인다.
                selectMenu: (menu: CategoryKey) => set({ menu }),
                showToast: (message: string) => set({ toast: toToast(message) }),
                hideToast: () => set({ toast: null }),
                toggleWish: (id: number) =>
                    set((s) => {
                        const wished = s.wishlist.includes(id);
                        return {
                            wishlist: wished ? s.wishlist.filter((v) => v !== id) : [...s.wishlist, id],
                            toast: toToast(wished ? "좋아요를 해제했어요." : "좋아요에 담았어요."),
                        };
                    }),
                // 같은 상품·옵션이면 수량을 합산한다.
                addToCart: (item: CartItem) =>
                    set((s) => {
                        const same = (c: CartItem) => cartKey(c) === cartKey(item);
                        return {
                            cart: s.cart.some(same)
                                ? s.cart.map((c) => (same(c) ? { ...c, quantity: Math.min(c.quantity + item.quantity, MAX_QUANTITY) } : c))
                                : [...s.cart, item],
                            toast: toToast("장바구니에 담았어요."),
                        };
                    }),
                setQuantity: (key: string, quantity: number) =>
                    set((s) => ({ cart: s.cart.map((c) => (cartKey(c) === key ? { ...c, quantity } : c)) })),
                // 바꾼 옵션이 이미 담겨 있으면 한 줄로 합친다.
                changeOption: (key: string, option: string) =>
                    set((s) => {
                        const target = s.cart.find((c) => cartKey(c) === key);
                        if (!target || target.option === option) return {};
                        const next = { ...target, option };
                        const merged = s.cart.find((c) => cartKey(c) === cartKey(next));
                        if (merged) next.quantity = Math.min(next.quantity + merged.quantity, MAX_QUANTITY);
                        return {
                            cart: s.cart.filter((c) => c !== merged).map((c) => (c === target ? next : c)),
                            toast: toToast("옵션을 변경했어요."),
                        };
                    }),
                removeFromCart: (keys: string[]) => set((s) => ({ cart: s.cart.filter((c) => !keys.includes(cartKey(c))) })),
                setCouponKey: (couponKey: CouponKey | null) => set({ couponKey }),
                addCoupons: (ids: number[]) => set((s) => ({ ownedCoupons: [...new Set([...s.ownedCoupons, ...ids])] })),
                startCheckout: (checkout: CartItem[]) => set({ checkout }),
                requestPayment: (pendingPayment: { method: string; deposit: boolean; shipping: ShippingInfo }) => set({ pendingPayment }),
                completeOrder: (order: Order) =>
                    set((s) => ({
                        order,
                        orders: [order, ...s.orders],
                        checkout: [],
                        pendingPayment: null,
                        couponKey: null,
                        cart: s.cart.filter((c) => !order.items.some((i) => cartKey(i) === cartKey(c))),
                    })),
                confirmPurchase: (number: string) => set((s) => ({ confirmed: [...s.confirmed, number], toast: toToast("구매를 확정했어요.") })),
            }),
        ),
        {
            name: "babyshop",
            storage: createJSONStorage(() => sessionStorage),
            // 서버 렌더와 어긋나지 않도록 StoreHydration 에서 직접 불러온다.
            skipHydration: true,
            partialize: (s) => ({ cart: s.cart, wishlist: s.wishlist, couponKey: s.couponKey, ownedCoupons: s.ownedCoupons, checkout: s.checkout, order: s.order, pendingPayment: s.pendingPayment, orders: s.orders, confirmed: s.confirmed }),
        },
    ),
);

export default useBabyshopStore;
