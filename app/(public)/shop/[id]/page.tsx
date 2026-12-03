import { notFound } from "next/navigation";
import ProductDetail from "@/components/shop/detail/ProductDetail";
import { getProduct, PRODUCTS } from "@/api/shop/shop.data";

export function generateStaticParams() {
    return PRODUCTS.map((p) => ({ id: String(p.id) }));
}

export default async function Page({ params }: PageProps<"/shop/[id]">) {
    const { id } = await params;
    const product = getProduct(Number(id));
    if (!product) notFound();
    return <ProductDetail product={product} />;
}
