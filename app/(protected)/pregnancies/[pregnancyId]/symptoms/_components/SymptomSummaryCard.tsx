import Link from "next/link";
import { formatMonthDay, getConditionOption, getSymptomLabel } from "@/lib/symptom";
import type { SymptomCondition, SymptomRecordResponseDTO, SymptomType } from "@/types/symptom/symptom.type";
import ConditionIcon from "./ConditionIcon";

interface SymptomSummaryCardProps {
    pregnancyId: string;
    condition: SymptomCondition | null;
    symptoms: SymptomType[];
    recentRecords: SymptomRecordResponseDTO[];
    canSave: boolean;
    saving: boolean;
    message: { type: "success" | "error"; text: string } | null;
    onSave: () => void;
}

// 오른쪽 카드: 저장 전 입력 요약 + 최근 증상 기록 + 저장 버튼
export default function SymptomSummaryCard({
    pregnancyId, condition, symptoms, recentRecords, canSave, saving, message, onSave,
}: SymptomSummaryCardProps) {
    const selected = condition ? getConditionOption(condition) : null;

    return (
        <aside aria-label="오늘의 기록 요약" className="self-start rounded-3xl border border-[#ECEEF3] bg-white px-[34px] pb-[42px] pt-[42px] shadow-[0_6px_18px_rgb(0_0_0/0.06)]">
            <h2 className="text-[22px] font-bold leading-9 text-[#1B2340]">오늘의 기록 요약</h2>
            <p className="mt-1.5 text-[13px] leading-5 text-[#7A8194]">저장 전 입력한 내용을 확인해 주세요.</p>

            <div className="mt-[26px] rounded-3xl bg-[#FFF6C2] px-[27px] pb-[23px] pt-[26px]">
                <p className="text-[12px] leading-4 text-[#7A8194]">선택한 컨디션</p>
                <p className="mt-2.5 flex h-8 items-center gap-2 text-[20px] font-bold text-[#1B2340]">
                    {selected && condition ? (
                        <>
                            <ConditionIcon condition={condition} size={30} />
                            {selected.label}
                        </>
                    ) : (
                        <span className="text-[14px] font-medium text-[#7A8194]">선택 전</span>
                    )}
                </p>
                <p className="mt-[22px] text-[12px] leading-4 text-[#7A8194]">선택한 증상</p>
                <div className="mt-3 flex min-h-[31px] flex-wrap gap-x-3 gap-y-2">
                    {symptoms.length === 0 ? (
                        <span className="text-[14px] leading-[31px] text-[#7A8194]">선택 전</span>
                    ) : (
                        symptoms.map((symptom) => (
                            <span key={symptom} className="inline-flex h-[31px] items-center rounded-full bg-white px-[18px] text-[13px] font-bold text-[#00A98C]">
                                {getSymptomLabel(symptom)}
                            </span>
                        ))
                    )}
                </div>
            </div>

            <div className="mt-[35px] flex items-center justify-between">
                <h3 className="text-[18px] font-bold leading-[27px] text-[#1B2340]">최근 증상 기록</h3>
                <Link
                    href={`/pregnancies/${pregnancyId}/symptoms`}
                    className="text-[13px] font-bold text-[#00A98C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]">
                    전체보기
                </Link>
            </div>
            {recentRecords.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-[#ECEEF3] px-5 py-5 text-[14px] text-[#7A8194]">최근 증상 기록이 없어요.</p>
            ) : (
                <ul className="mt-4 flex flex-col gap-[11px]">
                    {recentRecords.map((record) => {
                        const recordCondition = getConditionOption(record.condition);
                        return (
                            <li key={record.id} className="relative flex h-[65px] items-center rounded-2xl border border-[#ECEEF3] bg-white px-5 shadow-[0_2px_8px_rgb(0_0_0/0.03)] transition-colors hover:border-[#00C9A7]">
                                {/* 행 전체를 누르면 해당 날짜의 증상 상세 화면으로 이동 */}
                                <Link
                                    href={`/pregnancies/${pregnancyId}/symptoms/${record.id}`}
                                    aria-label={`${formatMonthDay(record.record_date)} 증상 기록 상세 보기`}
                                    className="absolute inset-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]"
                                />
                                <span className="w-[62px] shrink-0 text-[14px] font-bold text-[#1B2340]">{formatMonthDay(record.record_date)}</span>
                                <span className="ml-[22px]"><ConditionIcon condition={record.condition} size={25} /></span>
                                <span className="ml-2 min-w-[47px] shrink-0 text-[13px] font-bold text-[#1B2340]">{recordCondition.label}</span>
                                <span className="min-w-0 flex-1 truncate text-[12px] text-[#9AA1B2]">
                                    {record.symptoms.length === 0
                                        ? "증상 없음"
                                        : record.symptoms.map((item) => getSymptomLabel(item.type)).join(", ")}
                                </span>
                                <span className="size-[9px] shrink-0 rounded-full bg-[#E3E6EC]" aria-hidden="true" />
                            </li>
                        );
                    })}
                </ul>
            )}

            <button
                type="button"
                onClick={onSave}
                disabled={!canSave || saving}
                className="mt-[31px] h-[66px] w-full rounded-full bg-[#00CBA8] text-[17px] font-bold text-white shadow-[0_10px_24px_rgb(0_203_168/0.28)] transition-colors hover:bg-[#00B898] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C] disabled:cursor-not-allowed disabled:bg-[#E6E9EC] disabled:text-[#9AA1B2] disabled:shadow-none">
                {saving ? "저장하고 있어요" : "오늘의 증상 기록 저장"}
            </button>
            {message && (
                <p role={message.type === "error" ? "alert" : "status"} className={`mt-3 text-center text-[12px] font-bold ${message.type === "error" ? "text-[#C2415D]" : "text-[#00A98C]"}`}>
                    {message.text}
                </p>
            )}
        </aside>
    );
}
