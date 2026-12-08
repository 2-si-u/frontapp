import Link from "next/link";
import { ChevronRight, Trash2 } from "lucide-react";
import { getConditionOption, getSymptomLabel } from "@/lib/symptom";
import { formatShortDate, formatWeekdayFull, roundHalfUp } from "@/lib/symptom-view";
import type { SymptomListItemDTO } from "@/types/symptom/symptom.type";
import ConditionIcon from "./ConditionIcon";
import IntensityBar from "./IntensityBar";

interface SymptomListRowProps {
    pregnancyId: string;
    canWrite: boolean;
    item: SymptomListItemDTO;
    isToday: boolean;
    deleting: boolean;
    onDelete: (item: SymptomListItemDTO) => void;
}

// 증상 목록의 날짜별 기록 카드. 카드를 누르면 해당 날짜의 상세 화면으로, 휴지통을 누르면 기록을 삭제한다.
export default function SymptomListRow({ pregnancyId, canWrite, item, isToday, deleting, onDelete }: SymptomListRowProps) {
    const condition = getConditionOption(item.condition);
    const intensity = item.average_intensity === null ? null : roundHalfUp(item.average_intensity);

    return (
        <li
            className={`relative flex min-h-[93px] items-center rounded-2xl py-3 bg-white ${
                isToday ? "border-2 border-[#00C9A7]" : "border border-[#ECEEF3] shadow-[0_2px_8px_rgb(0_0_0/0.03)]"
            }`}>
            {/* 카드 전체를 누르는 영역 */}
            <Link
                href={`/pregnancies/${pregnancyId}/symptoms/${item.id}`}
                aria-label={`${formatShortDate(item.record_date)} ${condition.label} 증상 기록 상세 보기`}
                className="absolute inset-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]"
            />

            <div className="pointer-events-none flex w-full items-center pl-[30px]">
                <div className="w-[100px] shrink-0">
                    <p className={`text-[20px] font-bold leading-7 ${isToday ? "text-[#00A98C]" : "text-[#1B2340]"}`}>
                        {formatShortDate(item.record_date)}
                    </p>
                    <p className="text-[20px] leading-7 text-[#A4AAB8]">{formatWeekdayFull(item.record_date)}</p>
                </div>

                <span className="h-[56px] w-px shrink-0 bg-[#EEF0F4]" aria-hidden="true" />

                <div className="flex w-[111px] shrink-0 flex-col items-center gap-1">
                    <ConditionIcon condition={item.condition} size={32} />
                    <span className="text-[20px] font-bold leading-7 text-[#1B2340]">{condition.label}</span>
                </div>

                <div className="min-w-0 flex-1 pr-5">
                    <div className="flex flex-wrap gap-[7px]">
                        {item.symptoms.length === 0 ? (
                            <span className="inline-flex h-8 items-center rounded-full bg-[#F1F2F5] px-3 text-[20px] font-bold text-[#9AA1B2]">
                                증상 없음
                            </span>
                        ) : (
                            item.symptoms.map((symptom) => (
                                <span
                                    key={symptom.type}
                                    className="inline-flex h-8 items-center rounded-full bg-[#E5F8F2] px-3 text-[20px] font-bold text-[#00A98C]">
                                    {getSymptomLabel(symptom.type)}
                                </span>
                            ))
                        )}
                    </div>
                    {item.memo && <p className="mt-2 truncate text-[20px] leading-7 text-[#3B4256]">{item.memo}</p>}
                </div>

                <div className="w-[190px] shrink-0">
                    <div className="flex items-center justify-between">
                        <span className="text-[20px] leading-7 text-[#A4AAB8]">증상 강도</span>
                        <span className="text-[20px] font-bold leading-7 text-[#1B2340]">{intensity ?? "-"} / 5</span>
                    </div>
                    <div className="mt-[10px]">
                        <IntensityBar filled={intensity ?? 0} segmentClassName="h-[6px] w-[23px]" gapClassName="gap-[3px]" />
                    </div>
                </div>

                {canWrite && <button
                    type="button"
                    disabled={deleting}
                    onClick={() => onDelete(item)}
                    aria-label={`${formatShortDate(item.record_date)} 증상 기록 삭제`}
                    className="pointer-events-auto relative z-10 ml-[19px] flex size-[33px] shrink-0 items-center justify-center rounded-lg bg-[#FFF1F4] text-[#E5566F] transition-colors hover:bg-[#FFE3E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5566F] disabled:cursor-not-allowed disabled:opacity-50">
                    <Trash2 size={15} aria-hidden="true" />
                </button>}

                <span className="flex w-[43px] shrink-0 justify-center text-[#B5BAC6]" aria-hidden="true">
                    <ChevronRight size={16} />
                </span>
            </div>
        </li>
    );
}
