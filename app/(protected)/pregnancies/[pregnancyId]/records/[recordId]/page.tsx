import { Suspense } from "react";
import RecordDetails from "../_components/RecordDetails";

type Params = Promise<{ pregnancyId: string; recordId: string }>;

async function Record({ params }: { params: Params }) {
    const { pregnancyId, recordId } = await params;
    return <RecordDetails pregnancyId={pregnancyId} id={Number(recordId)} />;
}

export default function Page({ params }: { params: Params }) {
    return <Suspense fallback={<p role="status">진료기록을 불러오는 중이에요.</p>}><Record params={params} /></Suspense>;
}
