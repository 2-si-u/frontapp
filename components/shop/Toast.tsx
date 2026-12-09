"use client";

import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

export default function Toast() {
    const toast = useBabyshopStore((s) => s.toast);
    const hideToast = useBabyshopStore((s) => s.hideToast);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(hideToast, 2200);
        return () => clearTimeout(timer);
    }, [toast, hideToast]);

    if (!toast) return null;

    return (
        <div
            key={toast.id}
            role="status"
            className="fixed bottom-10 left-1/2 z-50 flex animate-bs-toast items-center gap-2 rounded-full bg-bs-ink px-6 py-3 text-[20px] font-medium text-white shadow-xl"
        >
            <CheckCircle2 className="size-4 text-bs-mint" />
            {toast.message}
        </div>
    );
}
