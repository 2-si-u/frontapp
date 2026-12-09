import Link from "next/link";
import { FileText, Plus } from "lucide-react";

// 증상 기록이 하나도 없을 때의 빈 화면. "첫 증상 기록하기"를 누르면 작성 화면으로 이동한다.
export default function SymptomEmptyState({ pregnancyId, canWrite }: { pregnancyId: string; canWrite: boolean }) {
    return (
        <div className="flex flex-col items-center pt-[175px] text-center">
            <div className="relative flex size-[120px] items-center justify-center rounded-full bg-[#E5F8F2]">
                <FileText size={52} strokeWidth={1.8} className="text-[#00C9A7]" aria-hidden="true" />
                <span className="absolute bottom-[4px] right-[4px] flex size-[34px] items-center justify-center rounded-full bg-[#00C9A7] text-white ring-4 ring-[#E5F8F2]">
                    <Plus size={16} strokeWidth={3} aria-hidden="true" />
                </span>
            </div>
            <h3 className="mt-[28px] text-[22px] font-bold leading-[33px] text-[#1B2340]">아직 기록된 증상이 없어요</h3>
            {canWrite && <p className="mt-2 text-[20px] leading-6 text-[#A4AAB8]">
                오늘 몸 상태는 어떠세요?
                <br />
                첫 증상을 기록하면 날짜별로 모아서 보여드릴게요.
            </p>}
            {canWrite && <Link
                href={`/pregnancies/${pregnancyId}/symptoms/today`}
                className="mt-[32px] inline-flex h-[57px] w-[260px] items-center justify-center rounded-full bg-[#00CBA8] text-[20px] font-bold text-white shadow-[0_10px_24px_rgb(0_203_168/0.25)] transition-colors hover:bg-[#00B898] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]">
                + 첫 증상 기록하기
            </Link>}
        </div>
    );
}
