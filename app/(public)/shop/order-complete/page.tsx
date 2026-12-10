import OrderCompletePage from "@/components/shop/order/OrderCompletePage";
import MobileOrderComplete from "@/components/shop/mobile/MobileOrderComplete";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<OrderCompletePage />} mobile={<MobileOrderComplete />} />;
}
