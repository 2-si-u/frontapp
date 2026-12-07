import { ReactNode } from "react";
import { cn } from "@/lib/utils";

// 시안의 노란색 안내 박스: 왼쪽 연노랑(#FFF9CF)에서 오른쪽 노랑(#FFEC65)으로 이어지는 가로 그라데이션
export default function YellowBanner({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <div className={cn("rounded-3xl bg-[linear-gradient(90deg,#FFF9CF_0%,#FFEC65_80%)]", className)}>{children}</div>
    );
}
