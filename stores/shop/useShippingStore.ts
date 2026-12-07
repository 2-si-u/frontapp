import { create } from "zustand";
import { combine, createJSONStorage, persist } from "zustand/middleware";
import { ShippingInfo } from "@/types/shop/shop.type";

// 마지막으로 주문한 배송지. 다음 주문에도 남아야 해서 장바구니(sessionStorage)와 달리 localStorage 에 저장한다.
const useShippingStore = create(
    persist(
        combine({ saved: null as ShippingInfo | null }, (set) => ({
            saveShipping: (saved: ShippingInfo) => set({ saved }),
        })),
        {
            name: "babyshop-shipping",
            storage: createJSONStorage(() => localStorage),
            // 서버 렌더와 어긋나지 않도록 StoreHydration 에서 직접 불러온다.
            skipHydration: true,
        },
    ),
);

export default useShippingStore;
