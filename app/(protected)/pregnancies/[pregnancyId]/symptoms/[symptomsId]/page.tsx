import { Suspense } from "react";
import SymptomDetailContainer from "../_components/SymptomDetailContainer";

type PageParams = Promise<{ pregnancyId: string; symptomsId: string }>;

// params는 요청마다 달라지는 값이라 Suspense 안에서 읽어야 prerender가 막히지 않습니다. (calendars/page.tsx와 같은 방식)
async function SymptomDetail({ params }: { params: PageParams }) {
    const { pregnancyId, symptomsId } = await params;
    return <SymptomDetailContainer pregnancyId={pregnancyId} recordId={symptomsId} />;
}

// 증상 기록 상세 페이지: symptomsId는 증상 기록(pregnancy_records)의 id입니다.
export default function Page({ params }: { params: PageParams }) {
    return (
        <Suspense fallback={<p className="py-12 text-mute">증상 기록을 불러오고 있어요.</p>}>
            <SymptomDetail params={params} />
        </Suspense>
    );
}
