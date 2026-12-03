import Link from "next/link";
import { Check, ChevronLeft } from "lucide-react";
import { formatTimeLabel } from "@/lib/calender";
import { CONDITION_OPTIONS, MEMO_MAX_LENGTH, getConditionOption, getSymptomLabel } from "@/lib/symptom";
import {
    CONDITION_DESCRIPTIONS, DETAIL_INTENSITY_LABELS, formatDateWithWeekday, getConditionStep,
} from "@/lib/symptom-view";
import type { SymptomDetailResponseDTO } from "@/types/symptom/symptom.type";
import ConditionIcon from "./ConditionIcon";
import IntensityBar from "./IntensityBar";

interface SymptomDetailMainProps {
    pregnancyId: string;
    detail: SymptomDetailResponseDTO;
    gestation: string | null; // "임신 24주 2일"
    isToday: boolean;
    deleting: boolean;
    deleteError: string | null;
    onDelete: () => void;
}

// 왼쪽 카드: 날짜 제목, 컨디션, 기록한 증상(강도), 메모
export default function SymptomDetailMain({
    pregnancyId, detail, gestation, isToday, deleting, deleteError, onDelete,
}: SymptomDetailMainProps) {
    const condition = getConditionOption(detail.condition);
    const description = CONDITION_DESCRIPTIONS[detail.condition];
    const listHref = `/pregnancies/${pregnancyId}/symptoms`;
    // 오늘 기록만 작성 화면에서 수정할 수 있다 (하루 한 건, 오늘 기록만 수정)
    const canEdit = detail.writable && isToday;

    return (
        <section className="rounded-3xl border border-[#ECEEF3] bg-white px-[44px] pb-[44px] pt-[42px] shadow-[0_6px_18px_rgb(0_0_0/0.06)]">
            <Link
                href={listHref}
                className="inline-flex items-center gap-1 text-[12.5px] leading-[18px] text-[#7A8194] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]">
                <ChevronLeft size={12} aria-hidden="true" />
                증상 기록 목록으로
            </Link>

            <div className="mt-[34px] flex items-start justify-between">
                <div>
                    {gestation && (
                        <span className="inline-flex h-6 items-center rounded-md bg-[#E5F8F2] px-2.5 text-[12px] font-bold text-[#00A98C]">
                            {gestation}
                        </span>
                    )}
                    <h1 className="mt-[9px] text-[27px] font-bold leading-10 text-[#1B2340]">
                        {formatDateWithWeekday(detail.record_date)} 증상 기록
                    </h1>
                    <p className="mt-1.5 text-[13px] leading-5 text-[#7A8194]">{formatTimeLabel(detail.recorded_at)} 기록</p>
                </div>
                {detail.writable && (
                    <div className="flex gap-[9px]">
                        {canEdit && (
                            <Link
                                href={`${listHref}/today`}
                                className="inline-flex h-[39px] items-center rounded-full border border-[#00C9A7] bg-white px-[19px] text-[13px] font-bold text-[#00A98C] hover:bg-[#F1FBF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]">
                                수정하기
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={onDelete}
                            disabled={deleting}
                            className="inline-flex h-[39px] items-center rounded-full border border-[#E2E5EC] bg-white px-[22px] text-[13px] font-medium text-[#3B4256] hover:bg-[#F8F9FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C] disabled:cursor-not-allowed disabled:opacity-60">
                            삭제
                        </button>
                    </div>
                )}
            </div>
            {deleteError && <p role="alert" className="mt-3 text-[12px] font-bold text-[#C2415D]">{deleteError}</p>}

            <hr className="mt-[33px] border-[#F0F2F6]" />

            {/* 컨디션 */}
            <div className="mt-[31px] flex items-baseline gap-3">
                <h2 className="text-[20px] font-bold leading-[30px] text-[#1B2340]">{isToday ? "오늘의 컨디션" : "이날의 컨디션"}</h2>
                <span className="text-[12px] text-[#A4AAB8]">5단계 중 {getConditionStep(detail.condition)}단계</span>
            </div>
            <div className="mt-[17px] flex h-[110px] items-center rounded-3xl bg-[#FFF6C2] px-[30px]">
                <ConditionIcon condition={detail.condition} size={60} />
                <div className="ml-[18px]">
                    <p className="text-[24px] font-bold leading-8 text-[#1B2340]">{condition.label}</p>
                    {description && <p className="mt-0.5 text-[13.5px] leading-5 text-[#6B7280]">{description}</p>}
                </div>
                <ul className="ml-auto flex gap-[18px]" aria-label="컨디션 5단계">
                    {CONDITION_OPTIONS.map((option) => {
                        const selected = option.value === detail.condition;
                        return (
                            <li key={option.value} className="flex w-[50px] flex-col items-center gap-1">
                                <ConditionIcon condition={option.value} size={32} />
                                <span className={`whitespace-nowrap text-[11px] leading-4 ${selected ? "font-bold text-[#00A98C]" : "text-[#A4AAB8]"}`}>
                                    {option.label}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* 기록한 증상 */}
            <div className="mt-[31px] flex items-baseline gap-3">
                <h2 className="text-[20px] font-bold leading-[30px] text-[#1B2340]">기록한 증상</h2>
                <span className="text-[12px] text-[#A4AAB8]">{detail.symptoms.length}개</span>
            </div>
            {detail.symptoms.length === 0 ? (
                <p className="mt-4 flex h-[76px] items-center rounded-[18px] border border-[#ECEEF3] bg-[#F8F9FB] px-[25px] text-[14px] text-[#7A8194]">
                    이 날은 선택한 증상이 없어요.
                </p>
            ) : (
                <ul className="mt-4 flex flex-col gap-[17px]">
                    {detail.symptoms.map((symptom) => (
                        <li key={symptom.type} className="flex h-[76px] items-center justify-between rounded-[18px] border border-[#ECEEF3] bg-[#F8F9FB] px-[25px]">
                            <span className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#00C9A7] px-3.5 text-[14px] font-bold text-white">
                                <Check size={15} strokeWidth={3} aria-hidden="true" />
                                {getSymptomLabel(symptom.type)}
                            </span>
                            <span className="flex items-center gap-3">
                                <span className="text-[13px] text-[#A4AAB8]">강도</span>
                                <IntensityBar
                                    filled={symptom.intensity ?? 0}
                                    segmentClassName="h-[7px] w-7"
                                    gapClassName="gap-1"
                                />
                                <span className="text-[13px] font-bold text-[#1B2340]">
                                    {symptom.intensity === null
                                        ? "-"
                                        : `${symptom.intensity} / 5 · ${DETAIL_INTENSITY_LABELS[symptom.intensity]}`}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {/* 메모 */}
            {detail.memo && (
                <>
                    <h2 className="mt-[31px] text-[20px] font-bold leading-[30px] text-[#1B2340]">메모</h2>
                    <div className="relative mt-[17px] min-h-[124px] rounded-[18px] border border-[#ECEEF3] bg-[#F8F9FB] px-[27px] pb-12 pt-[22px]">
                        <p className="whitespace-pre-wrap break-words text-[14px] leading-[26px] text-[#3B4256]">{detail.memo}</p>
                        <span className="absolute bottom-4 right-[30px] text-[12px] leading-none text-[#A4AAB8]">
                            {detail.memo.length} / {MEMO_MAX_LENGTH}
                        </span>
                    </div>
                </>
            )}
        </section>
    );
}
