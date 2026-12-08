import type { Metadata } from "next";
import { Suspense } from "react";
import CommunityLayout from "./_components/CommunityLayout";

export const metadata: Metadata = {
    title: "커뮤니티 | NESTEP",
    description: "임신과 육아의 순간을 나누고, 서로의 하루를 응원하는 커뮤니티입니다.",
};

export default function Page() {
    return (
        <div className="bg-white font-pretendard text-[20px] text-ink">
            <h1 className="pt-[26px] text-[48px] leading-[1.4] font-extrabold tracking-tight">
                우리의 이야기가 <span className="text-primary">모이는 곳</span>
            </h1>
            {/* 주소의 ?page= 값은 요청마다 달라서 Suspense 안에서 읽습니다. */}
            <Suspense fallback={<p className="py-20 text-center">게시글을 불러오는 중...</p>}>
                <CommunityLayout />
            </Suspense>
        </div>
    );
}
