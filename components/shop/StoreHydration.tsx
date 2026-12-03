"use client";

import { useEffect } from "react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

// 새로고침해도 장바구니·주문 정보가 남도록 sessionStorage 값을 불러온다.
export default function StoreHydration() {
    useEffect(() => {
        Promise.resolve(useBabyshopStore.persist.rehydrate()).then(() => useBabyshopStore.setState({ hydrated: true }));
    }, []);
    return null;
}
