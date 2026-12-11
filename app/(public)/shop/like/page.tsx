import LikePage from "@/components/shop/sub/LikePage";
import MobileLike from "@/components/shop/mobile/MobileLike";
import Responsive from "@/components/shop/mobile/Responsive";

export default function Page() {
    return <Responsive pc={<LikePage />} mobile={<MobileLike />} />;
}
