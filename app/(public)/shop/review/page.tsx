import { Suspense } from "react";
import ReviewWritePage from "@/components/shop/write/ReviewWritePage";

export default function Page() {
    return (
        <Suspense fallback={null}>
            <ReviewWritePage />
        </Suspense>
    );
}
