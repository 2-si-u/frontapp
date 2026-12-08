import { formatPrice, getProduct } from "@/api/shop/shop.data";
import { cartKey } from "@/api/shop/shop.order";
import { CartItem } from "@/types/shop/shop.type";
import ProductThumb from "../ProductThumb";
import { cn } from "@/lib/utils";

// 주문서·주문 완료에서 함께 쓰는 주문 상품 목록
export default function OrderItems({ items, large, tall }: { items: CartItem[]; large?: boolean; tall?: boolean }) {
    return (
        <ul className={cn("divide-y divide-black/8 rounded-3xl border border-black/8 px-6", large ? "py-[17px]" : "py-3", tall && "pb-[19px] pt-[11px]")}>
            {items.map((item) => {
                const p = getProduct(item.productId);
                if (!p) return null;
                return (
                    <li key={cartKey(item)} className={cn("flex items-center", large ? "gap-5.5 py-[19px]" : "gap-5 py-3", tall && "py-[13px]")}>
                        <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="sm" className={cn("size-22 shrink-0 rounded-2xl", tall && "h-[105px] w-[86px]")} />
                        <div className="min-w-0 flex-1">
                            <p className={cn("font-semibold text-bs-mint", large ? "text-[20px]" : "text-[20px]")}>{p.label ?? p.brand}</p>
                            <p className={cn("truncate font-bold text-[#284C45]", large ? "mt-2.5 text-[20px]" : "mt-1.5 text-[20px]")}>{p.name}</p>
                            <p className={cn("text-bs-sub", large ? "mt-2.5 text-[20px]" : "mt-1.5 text-[20px]")}>{item.option}</p>
                        </div>
                        <span className={cn("text-bs-sub", large ? "text-[20px]" : "text-[20px]")}>{item.quantity}개</span>
                        <span className={cn("w-32 text-right font-bold text-[#284C45]", large ? "text-xl" : "text-[20px]")}>{formatPrice(p.price * item.quantity)}</span>
                    </li>
                );
            })}
        </ul>
    );
}
