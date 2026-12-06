import { Suspense } from "react";
import RecordList from "./_components/RecordList";

async function Records({ params }: { params: Promise<{ pregnancyId: string }> }) {
    const { pregnancyId } = await params;
    return <RecordList key={pregnancyId} pregnancyId={pregnancyId} />;
}

export default function Page({ params }: { params: Promise<{ pregnancyId: string }> }) {
    return <Suspense fallback={<p role="status">진료기록을 불러오는 중이에요.</p>}><Records params={params} /></Suspense>;
}
