import OrderHistoryPage from "@/components/shop/sub/OrderHistoryPage";
import MobileHistory from "@/components/shop/mobile/MobileHistory";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<OrderHistoryPage />} mobile={<MobileHistory />} />;
}
