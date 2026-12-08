import type { Metadata } from "next";
import { Suspense } from "react";
import SupportListContainer from "./_components/SupportListContainer";
import SupportNotice from "./_components/SupportNotice";

export const metadata: Metadata = {
    title: "정부 지원 정책 | NESTEP",
    description: "임신·출산·육아 정부 지원 정책을 찾아보세요.",
};

// 지원 정책 목록 페이지
export default function Page() {
    return (
        <div className="px-4 pt-8 pb-14 font-pretendard text-[#253B3A] sm:px-0">
            <h1 className="font-nanum-square-round text-3xl font-extrabold sm:text-4xl">정부 지원 정책</h1>
            <p className="mt-3 text-[#61766D]">임신·출산·육아에 필요한 지원을 찾아보세요.</p>
            {/* 주소의 검색 조건을 읽는 화면은 Suspense 안에 둡니다. */}
            <Suspense fallback={<p className="py-20 text-center text-[#85938A]">지원 정책을 불러오는 중...</p>}>
                <SupportListContainer />
            </Suspense>
            <SupportNotice />
        </div>
    );
}
