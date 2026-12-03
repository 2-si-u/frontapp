import { ReactNode } from "react";
import { Heart } from "lucide-react";

// 마이/카테고리 하위 페이지 공통: 제목 영역 + 본문 + 하단 브랜드 배너
export default function SubPageShell({ title, desc, children, brandBanner = true }: { title: string; desc: string; children: ReactNode; brandBanner?: boolean }) {
    return (
        <main className="mx-auto w-full max-w-desktop-n pb-28 pt-18">
            <h1 className="text-[32px] font-bold leading-tight text-[#284C45]">{title}</h1>
            <p className="mt-4 text-xs text-[#82958E]">{desc}</p>
            <div className="mt-10">{children}</div>
            {brandBanner && (
                <div className="mt-14 flex items-center justify-between rounded-3xl bg-bs-mint px-10 py-6 text-white">
                    <div>
                        <p className="text-lg font-bold">엄마의 오늘에, 아기의 포근한 내일</p>
                        <p className="mt-1.5 text-[10px] font-semibold tracking-wider">NESTEP BABY SHOP</p>
                    </div>
                    <Heart className="mr-6 size-8" strokeWidth={1.5} aria-hidden="true" />
                </div>
            )}
        </main>
    );
}
