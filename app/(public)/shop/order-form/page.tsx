import OrderFormPage from "@/components/shop/order/OrderFormPage";
import MobileOrderForm from "@/components/shop/mobile/MobileOrderForm";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<OrderFormPage />} mobile={<MobileOrderForm />} />;
}
