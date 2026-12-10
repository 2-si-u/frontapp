import PaymentPage from "@/components/shop/order/PaymentPage";
import { MobileBar, MobileMain } from "@/components/shop/mobile/MobileShell";
import Responsive from "@/components/shop/mobile/Responsive";
import OrderShell from "@/components/shop/order/OrderShell";

export default function Page() {
    return (
        <Responsive
            pc={<OrderShell step={2} desc="결제 내용을 확인해 주세요."><PaymentPage /></OrderShell>}
            mobile={<MobileMain><MobileBar title="결제" backTo="/shop/order-form" /><PaymentPage /></MobileMain>}
        />
    );
}
