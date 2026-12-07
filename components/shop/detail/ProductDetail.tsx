"use client";

import { Product } from "@/types/shop/shop.type";
import PurchaseSummary from "./PurchaseSummary";
import TrustBanner from "./TrustBanner";
import DetailTabs from "./DetailTabs";

export default function ProductDetail({ product }: { product: Product }) {
    return (
        <main className="bs-detail mx-auto max-w-7xl space-y-16 px-8 pb-28">
            <PurchaseSummary product={product} />
            <TrustBanner />
            <DetailTabs product={product} />
        </main>
    );
}
