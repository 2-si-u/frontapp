import { Suspense, type ReactNode } from "react";
import PregnancyHeader from "./PregnancyHeader";
import PregnancyFooter from "./PregnancyFooter";
import GuardianViewBanner from "./GuardianViewBanner";
import EndedPregnancyBanner from "./EndedPregnancyBanner";

// UserPageLayout 안쪽(본문 영역)에서 pregnancies 하위 페이지만 공유하는 헤더·푸터를 붙입니다.
export default function PregnancyLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-full flex-col">
            <Suspense fallback={null}><GuardianViewBanner /></Suspense>
            <Suspense fallback={null}><EndedPregnancyBanner /></Suspense>
            <Suspense fallback={null}><PregnancyHeader /></Suspense>
            <div className="flex-1">{children}</div>
            <Suspense fallback={null}><PregnancyFooter /></Suspense>
        </div>
    );
}
