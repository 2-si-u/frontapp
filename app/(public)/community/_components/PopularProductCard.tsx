import Link from "next/link";
import type { PopularProduct } from "@/types/community/communityFeed.type";
import { FOCUS_RING } from "@/constants/community/feed";
import { getPopularBaseDayLabel } from "@/lib/community/popularProducts";
import ProductRankItem from "./ProductRankItem";

interface PopularProductCardProps {
    products: PopularProduct[];
    // 목록을 받은 시각(ms)입니다. 기준일 표기에 사용합니다.
    fetchedAt: number;
    loading: boolean;
    error: boolean;
}

export default function PopularProductCard({ products, fetchedAt, loading, error }: PopularProductCardProps) {
    // 받은 시각으로 계산하므로 서버 렌더링 결과와 어긋나지 않고, 09:00 이후 새 목록을 받으면 함께 바뀝니다.
    const baseDay = fetchedAt > 0 ? getPopularBaseDayLabel(fetchedAt) : "오늘";

    const message = loading ? "인기상품을 불러오는 중..." : error ? "인기상품을 불러오지 못했어요" : products.length === 0 ? "아직 인기상품이 없어요" : null;

    return (
        <section className="rounded-feed-lg border border-line bg-white px-5 pt-5 pb-2.5">
            <div className="flex items-center justify-between">
                <h2 className="text-[20px] leading-6 font-bold text-ink">오늘의 인기상품</h2>
                <Link href="/shop" className={`text-[20px] font-bold text-brand-text ${FOCUS_RING}`}>더보기 →</Link>
            </div>
            <p className="mt-0.5 border-b border-line pb-2.5 text-[20px] leading-7 font-bold text-mute-light">베이비샵 · {baseDay} 09:00 기준</p>
            {message ? (
                <p className="py-5 text-center text-[20px] text-mute">{message}</p>
            ) : (
                <ol className="mt-[9px] flex flex-col gap-2.5">
                    {products.map((product) => (
                        <ProductRankItem
                            key={product.id}
                            rank={product.rank}
                            name={product.name}
                            discountRate={product.discountRate}
                            price={product.price}
                            thumbnailUrl={product.thumbnailUrl}
                        />
                    ))}
                </ol>
            )}
        </section>
    );
}
