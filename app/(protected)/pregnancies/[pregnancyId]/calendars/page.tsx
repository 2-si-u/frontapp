import { Suspense } from "react";
import CalendarContainer from "./_components/CalendarContainer";

async function Calendar({ params }: { params: Promise<{ pregnancyId: string }> }) {
    const { pregnancyId } = await params;
    return <CalendarContainer pregnancyId={pregnancyId} />;
}

export default function Page({ params }: { params: Promise<{ pregnancyId: string }> }) {
    return (
        <Suspense fallback={<p className="py-12 text-mute">캘린더를 불러오고 있어요.</p>}>
            <Calendar params={params} />
        </Suspense>
    );
}
