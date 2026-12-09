import { Suspense } from "react";
import ReviewWritePage from "@/components/shop/write/ReviewWritePage";
import MobileReviewWrite from "@/components/shop/mobile/MobileReviewWrite";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return (
        <Suspense fallback={null}>
            <Responsive pc={<ReviewWritePage />} mobile={<MobileReviewWrite />} />
        </Suspense>
    );
}
