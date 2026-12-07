"use client";

import { useEffect } from "react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import useShippingStore from "@/stores/shop/useShippingStore";

// 새로고침해도 장바구니·주문 정보(sessionStorage)와 저장한 배송지(localStorage)가 남도록 불러온다.
export default function StoreHydration() {
    useEffect(() => {
        Promise.all([useBabyshopStore.persist.rehydrate(), useShippingStore.persist.rehydrate(), useBoardStore.persist.rehydrate()]).then(() => useBabyshopStore.setState({ hydrated: true }));
    }, []);
    return null;
}
