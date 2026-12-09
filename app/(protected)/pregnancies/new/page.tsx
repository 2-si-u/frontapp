import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentPregnancyServer, getDefaultMotherPregnancyIdServer } from "@/api/pregnancies/pregnancy.server.api";
import NewContainer from "./_components/NewContainer";

type SearchParams = Promise<{ register?: string }>;

// 이미 임신 정보가 있으면 등록 폼을 그리기 전에 서버에서 바로 상세 페이지로 보냅니다.
// 임신 정보가 없는 보호자는 산모의 화면으로 보내되, 등록 버튼(?register=1)으로 들어오면 폼을 보여줍니다.
// 요청마다 달라지는 데이터(쿠키, fetch)는 Suspense 안에서 읽어야 prerender가 막히지 않습니다.
async function NewOrRedirect({ searchParams }: { searchParams: SearchParams }) {
    const pregnancy = await getCurrentPregnancyServer();
    if (pregnancy) redirect(`/pregnancies/${pregnancy.id}`);

    const registering = (await searchParams).register === "1";
    if (!registering) {
        const motherPregnancyId = await getDefaultMotherPregnancyIdServer();
        if (motherPregnancyId !== null) redirect(`/pregnancies/${motherPregnancyId}`);
    }

    return <NewContainer registering={registering} />;
}

export default function PregnancyNewPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <Suspense fallback={null}>
            <NewOrRedirect searchParams={searchParams} />
        </Suspense>
    );
}
