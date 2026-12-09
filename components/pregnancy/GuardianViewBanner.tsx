"use client";

import Link from "next/link";
import { Eye } from "lucide-react";
import useGuardianView from "@/hooks/pregnancy/useGuardianView";
import { REGISTER_PREGNANCY_HREF } from "@/lib/pregnancy/default-mother";

// 보호자가 산모의 임신 화면을 볼 때만 페이지 위에 보여 주는 안내입니다.
export default function GuardianViewBanner() {
    const { readOnly, motherName, hasOwnPregnancy } = useGuardianView();
    if (!readOnly) return null;

    return (
        <div role="status" className="mt-5 flex items-center gap-4 rounded-feed-lg border border-brand bg-brand-subtle px-6 py-4 font-pretendard text-ink">
            <Eye size={22} className="shrink-0 text-brand-text" aria-hidden="true" />
            <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[20px] font-bold">
                    보호자용 보기 페이지
                    <span className="rounded-pill bg-brand px-3 py-0.5 text-[20px] font-bold text-white">읽기 전용</span>
                </p>
                <p className="mt-1 text-[20px] text-mute">{motherName}님의 임신 기록을 보고 있어요. 내용을 추가하거나 수정·삭제할 수 없어요.</p>
            </div>
            {!hasOwnPregnancy && (
                <Link href={REGISTER_PREGNANCY_HREF} className="shrink-0 text-[20px] font-bold text-brand-text hover:underline">내 임신 등록</Link>
            )}
            <Link href="/my"className="shrink-0 text-[20px] font-bold text-brand-text hover:underline">마이페이지로</Link>
        </div>
    );
}
