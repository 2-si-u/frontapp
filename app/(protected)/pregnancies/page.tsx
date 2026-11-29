import Link from "next/link";
import PregnancyFooter from "@/components/pregnancy/PregnancyFooter";
import NoInfoPregnancyHeader from "@/components/pregnancy/NoInfoPregnancyHeader";
import ExistingPregnancyRedirect from "@/components/pregnancy/ExistingPregnancyRedirect";

export default function PregnanciesPage() {
    // 임신·보호자 연결 조회를 구현하기 전까지는 임시 화면입니다.
    return (
        <>
            <ExistingPregnancyRedirect />
            <NoInfoPregnancyHeader />
            <h1>임신 관리</h1>
            <Link href="/pregnancies/new" className="bg-blue-200">임신 등록</Link>
            <PregnancyFooter />
        </>
    );
}
