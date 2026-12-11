import CategoryPage from "@/components/shop/sub/CategoryPage";
import MobileCategory from "@/components/shop/mobile/MobileCategory";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<CategoryPage />} mobile={<MobileCategory />} />;
}
