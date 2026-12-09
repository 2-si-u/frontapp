import CartPage from "@/components/shop/order/CartPage";
import MobileCart from "@/components/shop/mobile/MobileCart";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<CartPage />} mobile={<MobileCart />} />;
}
