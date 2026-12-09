import { Suspense, type ReactNode } from "react";
import BabyshopHeader from "@/components/shop/BabyshopHeader";
import StoreHydration from "@/components/shop/StoreHydration";
import Toast from "@/components/shop/Toast";
import "./shop.css";

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <div className="bs-shop bg-white">
            <div className="hidden md:block"><Suspense fallback={null}><BabyshopHeader /></Suspense></div>
            <Suspense fallback={null}>{children}</Suspense>
            <Toast />
            <StoreHydration />
        </div>
    );
}
