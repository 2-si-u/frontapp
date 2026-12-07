import { Suspense } from "react";
import InquiryWritePage from "@/components/shop/write/InquiryWritePage";

export default function Page() {
    return (
        <Suspense fallback={null}>
            <InquiryWritePage />
        </Suspense>
    );
}
