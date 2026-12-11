import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/shop/detail/ProductDetail";
import MobileDetail from "@/components/shop/mobile/MobileDetail";
import Responsive from "@/components/shop/mobile/Responsive";
import { getProduct, PRODUCTS } from "@/api/shop/shop.data";

export function generateStaticParams() {
    return PRODUCTS.map((p) => ({ id: String(p.id) }));
}

// 주소의 id 를 읽는 부분만 Suspense 안에 둔다. (params 를 Suspense 밖에서 기다리면 Next.js 가 오류로 알린다)
async function ProductContent({ params }: { params: PageProps<"/shop/[id]">["params"] }) {
    const { id } = await params;
    const product = getProduct(Number(id));
    if (!product) notFound();
    return <Responsive pc={<ProductDetail product={product} />} mobile={<MobileDetail product={product} />} />;
}

export default function Page({ params }: PageProps<"/shop/[id]">) {
    return (
        <Suspense fallback={null}>
            <ProductContent params={params} />
        </Suspense>
    );
}
