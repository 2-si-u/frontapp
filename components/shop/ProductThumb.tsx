import { cn } from "@/lib/utils";

interface ProductThumbProps {
    emoji: string;
    src?: string;
    alt?: string;
    tint: string;
    className?: string;
    size?: "sm" | "md" | "lg";
}

const SIZE = { sm: "text-3xl", md: "text-6xl", lg: "text-8xl" };

// 상품 이미지가 없을 때 쓰는 파스텔 플레이스홀더
export default function ProductThumb({ emoji, src, alt = "", tint, className, size = "md" }: ProductThumbProps) {
    if (src) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt} loading="lazy" className={cn("bg-white object-cover", className)} />
        );
    }
    return (
        <div
            className={cn("flex items-center justify-center", SIZE[size], className)}
            style={{ backgroundColor: tint }}
            aria-hidden="true"
        >
            {emoji}
        </div>
    );
}
