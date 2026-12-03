import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getConditionOption, getSymptomLabel, formatMonthDay } from "@/lib/symptom";
import { formatDateWithWeekday, formatWeekdayShort, withSubjectParticle } from "@/lib/symptom-view";
import { parseDateKey } from "@/lib/calender";
import type { SymptomDetailResponseDTO, SymptomNeighborDTO } from "@/types/symptom/symptom.type";
import ConditionIcon from "./ConditionIcon";

interface SymptomDetailSideProps {
    pregnancyId: string;
    detail: SymptomDetailResponseDTO;
    isToday: boolean;
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]";

// 이전/다음 기록 카드: 기록이 있으면 해당 날짜의 상세로 이동, 없으면 안내 문구만 보여준다.
function NeighborCard({
    pregnancyId, neighbor, direction, emptyText,
}: { pregnancyId: string; neighbor: SymptomNeighborDTO | null; direction: "previous" | "next"; emptyText: string }) {
    const Arrow = direction === "previous" ? ChevronLeft : ChevronRight;

    if (neighbor === null) {
        return (
            <p className="flex h-[52px] items-center gap-3 rounded-2xl border border-[#ECEEF3] bg-[#F8F9FB] px-5 text-[13px] text-[#A4AAB8]">
                <Arrow size={12} aria-hidden="true" />
                {emptyText}
            </p>
        );
    }

    const condition = getConditionOption(neighbor.condition);
    const symptoms = neighbor.symptoms.length === 0 ? "증상 없음" : neighbor.symptoms.map(getSymptomLabel).join(", ");
    return (
        <Link
            href={`/pregnancies/${pregnancyId}/symptoms/${neighbor.id}`}
            className={`flex h-[68px] items-center rounded-2xl border border-[#ECEEF3] bg-white px-5 transition-colors hover:border-[#00C9A7] ${FOCUS}`}>
            <Arrow size={12} className="text-[#7A8194]" aria-hidden="true" />
            <span className="ml-4"><ConditionIcon condition={neighbor.condition} size={30} /></span>
            <span className="ml-3 min-w-0">
                <span className="block text-[14px] font-bold leading-5 text-[#1B2340]">{formatDateWithWeekday(neighbor.record_date)}</span>
                <span className="block truncate text-[12px] leading-4 text-[#A4AAB8]">{condition.label} · {symptoms}</span>
            </span>
        </Link>
    );
}

// 오른쪽 카드: 이번 주 컨디션, 다른 기록 보기, 이번 주 반복 증상 TIP, 수정·목록 버튼
export default function SymptomDetailSide({ pregnancyId, detail, isToday }: SymptomDetailSideProps) {
    const listHref = `/pregnancies/${pregnancyId}/symptoms`;
    const canEdit = detail.writable && isToday;
    const weekStart = detail.week[0]?.date;
    const weekTop = detail.week_top_symptom;

    return (
        <aside aria-label="이번 주 컨디션" className="self-start rounded-3xl border border-[#ECEEF3] bg-white px-[35px] pb-[35px] pt-[42px] shadow-[0_6px_18px_rgb(0_0_0/0.06)]">
            <h2 className="text-[24px] font-bold leading-9 text-[#1B2340]">이번 주 컨디션</h2>
            {weekStart && (
                <p className="mt-1.5 text-[13px] leading-5 text-[#A4AAB8]">
                    {formatMonthDay(weekStart)} ~ {formatMonthDay(detail.record_date)} 기록이에요.
                </p>
            )}

            <ol className="mt-[38px] grid grid-cols-7">
                {detail.week.map((day) => {
                    const selected = day.date === detail.record_date;
                    return (
                        <li
                            key={day.date}
                            className={`flex flex-col items-center rounded-xl border-2 py-2 ${selected ? "border-[#00C9A7]" : "border-transparent"}`}>
                            <span className={`text-[11px] leading-4 ${selected ? "font-bold text-[#00A98C]" : "text-[#A4AAB8]"}`}>
                                {formatWeekdayShort(day.date)}
                            </span>
                            <span className="mt-2">
                                {day.condition ? (
                                    <ConditionIcon condition={day.condition} size={30} />
                                ) : (
                                    <span className="block size-[30px] rounded-full bg-[#F3E9B5]" aria-label="기록 없음" />
                                )}
                            </span>
                            <span className={`mt-[9px] text-[13px] font-bold leading-[18px] ${selected ? "text-[#00A98C]" : "text-[#1B2340]"}`}>
                                {parseDateKey(day.date).day}
                            </span>
                        </li>
                    );
                })}
            </ol>

            <h3 className="mt-[33px] text-[16px] font-bold leading-6 text-[#1B2340]">다른 기록 보기</h3>
            <div className="mt-3 flex flex-col gap-3">
                <NeighborCard pregnancyId={pregnancyId} neighbor={detail.previous} direction="previous" emptyText="이전 기록이 없어요" />
                <NeighborCard pregnancyId={pregnancyId} neighbor={detail.next} direction="next" emptyText="다음 기록이 아직 없어요" />
            </div>

            {weekTop && (
                <div className="mt-6 rounded-2xl bg-[#E7F7F2] px-5 py-[18px]">
                    <p className="text-[14px] font-bold leading-5 text-[#00A98C]">
                        {withSubjectParticle(getSymptomLabel(weekTop.type))} 이번 주 {weekTop.count}번 기록됐어요
                    </p>
                    <p className="mt-2 text-[12px] leading-5 text-[#3B4256]">
                        증상이 반복되면 다음 진료 때 의료진에게 이 기록을 함께 보여 주세요.
                    </p>
                </div>
            )}

            <div className="mt-6 flex flex-col gap-6">
                {canEdit && (
                    <Link
                        href={`${listHref}/today`}
                        className={`inline-flex h-[66px] items-center justify-center rounded-full bg-[#00CBA8] text-[17px] font-bold text-white shadow-[0_10px_24px_rgb(0_203_168/0.25)] transition-colors hover:bg-[#00B898] ${FOCUS}`}>
                        증상 기록 수정하기
                    </Link>
                )}
                <Link
                    href={listHref}
                    className={`inline-flex h-14 items-center justify-center rounded-full border border-[#E2E5EC] bg-white text-[15px] font-bold text-[#00A98C] transition-colors hover:bg-[#F1FBF8] ${FOCUS}`}>
                    목록으로 돌아가기
                </Link>
            </div>
        </aside>
    );
}
