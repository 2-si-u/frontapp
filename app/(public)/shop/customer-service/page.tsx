import CustomerServicePage from "@/components/shop/sub/CustomerServicePage";
import MobileCustomer from "@/components/shop/mobile/MobileCustomer";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<CustomerServicePage />} mobile={<MobileCustomer />} />;
}
