import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentPregnancyServer } from "@/api/pregnancies/pregnancy.server.api";
import NewContainer from "./_components/NewContainer";

// 이미 임신 정보가 있으면 등록 폼을 그리기 전에 서버에서 바로 상세 페이지로 보냅니다.
// 요청마다 달라지는 데이터(쿠키, fetch)는 Suspense 안에서 읽어야 prerender가 막히지 않습니다.
async function NewOrRedirect() {
    const pregnancy = await getCurrentPregnancyServer();
    if (pregnancy) redirect(`/pregnancies/${pregnancy.id}`);

    return <NewContainer />;
}

export default function PregnancyNewPage() {
    return (
        <Suspense fallback={null}>
            <NewOrRedirect />
        </Suspense>
    );
}
