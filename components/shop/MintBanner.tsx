import { ReactNode } from "react";

// 민트색 띠 배너 (메인 안내 배너 / 하단 푸터 배너 / 상세 CTA 공용)
export default function MintBanner({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <div className={`rounded-3xl bg-bs-mint px-8 py-7 text-white ${className}`}>{children}</div>
    );
}
