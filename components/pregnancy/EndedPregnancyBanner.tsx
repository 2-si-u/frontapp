"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Lock } from "lucide-react";
import usePregnancyHome from "@/hooks/pregnancy/usePregnancyHome";
import { formatFullDate } from "@/lib/format";

// 종료된 임신을 볼 때 페이지 위에 보여 주는 안내입니다. (기록은 조회만 가능)
// 보호자용 안내(GuardianViewBanner)와 같은 디자인을 씁니다.
export default function EndedPregnancyBanner() {
    const { pregnancyId } = useParams<{ pregnancyId: string }>();
    const { home, ended } = usePregnancyHome(pregnancyId);
    if (!home || !ended) return null;

    return (
        <div role="status" className="mt-5 flex items-center gap-4 rounded-feed-lg border border-brand bg-brand-subtle px-6 py-4 font-pretendard text-ink">
            <Lock size={22} className="shrink-0 text-brand-text" aria-hidden="true" />
            <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[20px] font-bold">
                    종료된 임신 기록 보기 페이지
                    <span className="rounded-pill bg-brand px-3 py-0.5 text-[20px] font-bold text-white">읽기 전용</span>
                </p>
                <p className="mt-1 text-[20px] text-mute">
                    {home.ended_on ? `${formatFullDate(home.ended_on)}에 종료된 임신이에요. ` : "종료된 임신이에요. "}
                    내용을 추가하거나 수정·삭제할 수 없어요.
                </p>
            </div>
            <Link href="/my" className="shrink-0 text-[20px] font-bold text-brand-text hover:underline">마이페이지로</Link>
        </div>
    );
}
