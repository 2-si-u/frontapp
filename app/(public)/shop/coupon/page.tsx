import CouponPage from "@/components/shop/sub/CouponPage";
import MobileCoupon from "@/components/shop/mobile/MobileCoupon";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<CouponPage />} mobile={<MobileCoupon />} />;
}
