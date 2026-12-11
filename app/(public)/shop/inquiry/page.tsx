import { Suspense } from "react";
import InquiryWritePage from "@/components/shop/write/InquiryWritePage";
import MobileInquiryWrite from "@/components/shop/mobile/MobileInquiryWrite";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return (
        <Suspense fallback={null}>
            <Responsive pc={<InquiryWritePage />} mobile={<MobileInquiryWrite />} />
        </Suspense>
    );
}
