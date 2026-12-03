import type { Metadata } from "next";
import MainContainer from "./_components/MainContainer";

export const metadata: Metadata = {
    title: "NESTEP | 임신·출산 케어",
    description: "산모와 아기의 건강한 여정을 함께하는 임신·출산 케어 플랫폼 NESTEP",
};

// 웹 메인 페이지 (/)
export default function Home() {
    return <MainContainer />;
}
