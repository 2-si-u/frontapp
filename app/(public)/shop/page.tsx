import BabyshopHome from "@/components/shop/home/BabyshopHome";
import MobileHome from "@/components/shop/mobile/MobileHome";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<BabyshopHome />} mobile={<MobileHome />} />;
}
