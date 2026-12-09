import type { Metadata } from "next";
import GuideHero from "./_components/GuideHero";
import GuideList from "./_components/GuideList";
import { guideArticles } from "./_data/guide-articles";

export const metadata: Metadata = {
    title: "임신·지원 정보 | NESTEP",
    description: "임신 준비와 임신 생활 정보, 출산·양육 지원 혜택을 확인하세요.",
};

export default function Page() {
    // TODO: 백엔드 정보 조회 API 연결. 현재는 첨부 자료를 요약한 초기 콘텐츠를 사용합니다.
    const benefitCount = guideArticles.filter((article) => article.category === "지원 혜택").length;
    const updatedAt = guideArticles.map((article) => article.source.collectedAt ?? "").sort().at(-1) || null;

    return (
        // 흰 배경에 내용을 공통 본문 폭(1320px)에 맞춥니다.
        <div className="mt-5 bg-white pb-14 font-pretendard tracking-[-0.02em] text-[#1B2330]">
            <div className="mx-auto w-330 pt-2">
                <GuideHero total={guideArticles.length} benefitCount={benefitCount} updatedAt={updatedAt} />
                <GuideList articles={guideArticles} />
                <div className="mt-10 flex items-center gap-3 rounded-[20px] border border-[#E3E8E6] bg-white px-6 py-4">
                    <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FFD95A] text-[15px] font-black">!</span>
                    <p className="text-[13px] leading-[1.6] text-[#4E5968]">안내 글은 수집 자료를 선별·요약했고, 지원 사업은 공공데이터포털(data.go.kr) 행정안전부 「대한민국 공공서비스(혜택) 정보」를 사용합니다. 정확한 내용은 원문과 담당 기관에서 확인하세요.</p>
                </div>
            </div>
        </div>
    );
}
