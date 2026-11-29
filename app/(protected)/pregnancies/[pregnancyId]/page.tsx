import { Suspense } from "react";
import PregnancyHome from "./_components/PregnancyHome";

async function Home({ params }: { params: Promise<{ pregnancyId: string }> }) {
    const { pregnancyId } = await params;
    return <PregnancyHome pregnancyId={pregnancyId} />;
}

export default function Page({ params }: { params: Promise<{ pregnancyId: string }> }) {
    return <Suspense fallback={<p className="py-12 text-[#7A8194]">임신 정보를 불러오고 있어요.</p>}><Home params={params} /></Suspense>;
}
