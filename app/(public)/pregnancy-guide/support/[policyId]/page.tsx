import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SupportDetail from "../_components/SupportDetail";

export const metadata: Metadata = {
    title: "지원 정책 상세 | NESTEP",
};

// 지원 정책 상세 페이지
export default function Page({ params }: { params: Promise<{ policyId: string }> }) {
    return (
        <div className="px-4 pt-8 pb-14 font-pretendard text-[#253B3A] sm:px-0">
            <Suspense fallback={<p className="py-20 text-center text-[#85938A]">지원 정책을 불러오는 중...</p>}>
                <PolicyContent params={params} />
            </Suspense>
        </div>
    );
}

// 주소의 번호를 확인한 뒤 상세 화면에 넘깁니다.
async function PolicyContent({ params }: { params: Promise<{ policyId: string }> }) {
    const { policyId } = await params;
    if (!/^[1-9]\d{0,14}$/.test(policyId)) notFound();
    return <SupportDetail policyId={Number(policyId)} />;
}
