import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentPregnancyServer, getPregnancyFetusesServer } from "@/api/pregnancies/pregnancy.server.api";
import UpdateContainer from "./_components/UpdateContainer";

// 현재 임신 정보와 태아 목록을 서버에서 불러와 수정 폼의 초기값으로 넘깁니다.
// 요청마다 달라지는 데이터(쿠키, fetch)는 Suspense 안에서 읽어야 prerender가 막히지 않습니다.
async function UpdateLoader({ params }: { params: Promise<{ pregnancyId: string }> }) {
    const { pregnancyId } = await params;
    const pregnancy = await getCurrentPregnancyServer();

    // 등록된 임신 정보가 없으면 등록 화면으로, 다른 임신의 수정 주소로 들어왔다면 내 임신 수정 화면으로 보냅니다.
    if (!pregnancy) redirect("/pregnancies/new");
    if (String(pregnancy.id) !== pregnancyId) redirect(`/pregnancies/${pregnancy.id}/update`);

    const fetuses = await getPregnancyFetusesServer(pregnancy.id);
    if (!fetuses) redirect(`/pregnancies/${pregnancy.id}`);

    return <UpdateContainer pregnancy={pregnancy} fetuses={fetuses} />;
}

export default function PregnancyUpdatePage({ params }: { params: Promise<{ pregnancyId: string }> }) {
    return (
        <Suspense fallback={<p className="py-12 text-mute">임신 정보를 불러오고 있어요.</p>}>
            <UpdateLoader params={params} />
        </Suspense>
    );
}
