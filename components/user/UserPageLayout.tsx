import { Suspense, type ReactNode } from "react";
import UserHeader from "./UserHeader";
import UserBreadcrumb from "./UserBreadcrumb";
import UserFooter from "./UserFooter";
import LoginPromptHost from "@/components/common/LoginPromptHost";

// 공개 페이지와 회원 전용 페이지가 같은 헤더·본문 너비를 공유합니다.
export default function UserPageLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col">
            <Suspense fallback={null}><UserHeader /></Suspense>
            {/* 메인 페이지처럼 data-full-bleed 를 가진 화면만 본문을 전체 폭으로 씁니다. 숨겨 둔(display:none) 이전 화면은 제외합니다. */}
            <main className="mx-auto w-330 min-w-330 flex-1 has-[>[data-full-bleed]:not([style*='none'])]:w-full">
                <Suspense fallback={null}><UserBreadcrumb /></Suspense>
                {children}
            </main>
            <UserFooter />
            <Suspense fallback={null}><LoginPromptHost /></Suspense>
        </div>
    );
}
