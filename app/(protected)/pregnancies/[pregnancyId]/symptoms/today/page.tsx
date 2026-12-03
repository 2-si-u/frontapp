import { Suspense } from "react";
import SymptomTodayContainer from "../_components/SymptomTodayContainer";

// params는 요청마다 달라지는 값이라 Suspense 안에서 읽어야 prerender가 막히지 않습니다. (calendars/page.tsx와 같은 방식)
async function SymptomToday({ params }: { params: Promise<{ pregnancyId: string }> }) {
    const { pregnancyId } = await params;
    return <SymptomTodayContainer pregnancyId={pregnancyId} />;
}

// 증상 기록 작성 페이지: 오늘의 컨디션·증상·강도·메모를 기록한다.
export default function Page({ params }: { params: Promise<{ pregnancyId: string }> }) {
    return (
        <Suspense fallback={<p className="py-12 text-mute">증상 기록 화면을 불러오고 있어요.</p>}>
            <SymptomToday params={params} />
        </Suspense>
    );
}
