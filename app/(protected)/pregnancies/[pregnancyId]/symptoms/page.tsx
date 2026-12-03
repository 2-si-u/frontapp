import { Suspense } from "react";
import SymptomListContainer from "./_components/SymptomListContainer";

// params는 요청마다 달라지는 값이라 Suspense 안에서 읽어야 prerender가 막히지 않습니다. (calendars/page.tsx와 같은 방식)
async function SymptomList({ params }: { params: Promise<{ pregnancyId: string }> }) {
    const { pregnancyId } = await params;
    return <SymptomListContainer pregnancyId={pregnancyId} />;
}

// 증상일지 메뉴: 나의 증상 기록(목록, 기록이 없으면 빈 화면) + 월 증상 요약
export default function Page({ params }: { params: Promise<{ pregnancyId: string }> }) {
    return (
        <Suspense fallback={<p className="py-12 text-mute">증상 기록을 불러오고 있어요.</p>}>
            <SymptomList params={params} />
        </Suspense>
    );
}
