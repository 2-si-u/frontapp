import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONDITION_OPTIONS, getConditionOption, getSymptomLabel } from "@/lib/symptom";
import { HEALTH_GUIDE_HREF, getMonthTip, roundHalfUp } from "@/lib/symptom-view";
import type { SymptomSummaryResponseDTO } from "@/types/symptom/symptom.type";
import ConditionIcon from "./ConditionIcon";
import IntensityBar from "./IntensityBar";

interface SymptomMonthSummaryProps {
    pregnancyId: string;
    canWrite: boolean;
    month: number;
    summary: SymptomSummaryResponseDTO | undefined;
}

// 상위 증상 막대의 진하기 (1위가 가장 진하다)
const RANK_OPACITY = [1, 0.55, 0.5, 0.45];

// 오른쪽 카드 "N월 증상 요약": 이번 달 기록으로 만든 요약 + 오늘 기록하기 버튼
export default function SymptomMonthSummary({ pregnancyId, canWrite, month, summary }: SymptomMonthSummaryProps) {
    const recordedDays = summary?.recorded_days ?? 0;
    const hasRecords = recordedDays > 0;
    const averageCondition = summary?.average_condition ? getConditionOption(summary.average_condition) : null;
    const averageIntensity = summary?.average_intensity ?? null;
    const topSymptoms = summary?.top_symptoms ?? [];
    const maxTopCount = topSymptoms[0]?.count ?? 1;
    const distribution = summary?.condition_distribution;
    const maxDistribution = distribution ? Math.max(0, ...CONDITION_OPTIONS.map((option) => distribution[option.value] ?? 0)) : 0;
    const highlightedCondition = maxDistribution > 0
        ? CONDITION_OPTIONS.find((option) => (distribution?.[option.value] ?? 0) === maxDistribution)?.value
        : undefined;
    const tip = getMonthTip(topSymptoms[0]?.type ?? null);

    return (
        <aside aria-label={`${month}월 증상 요약`} className="flex min-h-[970px] flex-col self-stretch rounded-feed-lg border border-line bg-surface px-8.5 py-9">
            <h2 className="text-[26px] font-bold text-[#1B2340]">{month}월 증상 요약</h2>
            <p className="mt-2 text-[20px] text-mute">이번 달 기록을 모아서 보여드려요</p>

            {/* 기록한 날 · 평균 컨디션 · 평균 증상 강도 */}
            <div className="mt-8 rounded-3xl bg-[#FFF6C2] px-[26px] pb-5 pt-6">
                <div className="grid grid-cols-[158px_1fr]">
                    <div>
                        <p className="text-[20px] leading-7 text-[#7A8194]">기록한 날</p>
                        <p className="mt-[7px] flex items-baseline gap-1 leading-9 text-[#1B2340]">
                            <span className="text-[26px] font-bold">{recordedDays}</span>
                            <span className="text-[20px] font-bold">일</span>
                        </p>
                    </div>
                    <div>
                        <p className="text-[20px] leading-7 text-[#7A8194]">평균 컨디션</p>
                        <p className="mt-[7px] flex h-9 items-center gap-2 text-[20px] font-bold text-[#1B2340]">
                            {averageCondition ? (
                                <>
                                    <ConditionIcon condition={averageCondition.value} size={32} />
                                    {averageCondition.label}
                                </>
                            ) : (
                                <>
                                    <span className="opacity-40"><ConditionIcon condition="NORMAL" size={32} /></span>
                                    <span className="text-[#A4AAB8]">-</span>
                                </>
                            )}
                        </p>
                    </div>
                </div>
                <p className="mt-[18px] text-[20px] leading-7 text-[#7A8194]">평균 증상 강도</p>
                <div className="mt-3 flex items-center justify-between">
                    <IntensityBar
                        filled={averageIntensity === null ? 0 : roundHalfUp(averageIntensity)}
                        segmentClassName="h-2 w-[31px]"
                        gapClassName="gap-[6px]"
                        emptyClassName="bg-[#F6E8A6]"
                    />
                    <span className="text-[20px] font-bold leading-7 text-[#1B2340]">
                        {averageIntensity === null ? "-" : averageIntensity} / 5
                    </span>
                </div>
            </div>

            {/* 자주 나타난 증상 */}
            <div className="mt-6 flex items-center justify-between">
                <h3 className="text-[20px] font-bold leading-6 text-[#1B2340]">자주 나타난 증상</h3>
                {hasRecords && topSymptoms.length > 0 && <span className="text-[20px] font-bold text-[#00A98C]">TOP {topSymptoms.length}</span>}
            </div>
            {topSymptoms.length === 0 ? (
                <p className="mt-3 flex h-[96px] items-center justify-center rounded-2xl bg-[#F8F9FB] px-4 text-center text-[20px] text-[#A4AAB8]">
                    기록이 쌓이면 자주 나타난 증상을 알려드려요
                </p>
            ) : (
                <ol className="mt-2 flex flex-col">
                    {topSymptoms.map((item, index) => (
                        <li key={item.type} className="flex h-10 items-center">
                            <span className={`w-[30px] text-[20px] font-bold ${index === 0 ? "text-[#00A98C]" : "text-[#A4AAB8]"}`}>{index + 1}</span>
                            <span className="w-[110px] truncate text-[20px] font-medium text-[#3B4256]">{getSymptomLabel(item.type)}</span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#EEF0F3]" aria-hidden="true">
                                <span
                                    className="block h-full rounded-full bg-[#00C9A7]"
                                    style={{ width: `${(item.count / maxTopCount) * 100}%`, opacity: RANK_OPACITY[index] ?? 0.45 }}
                                />
                            </span>
                            <span className="w-[60px] text-right text-[20px] font-bold text-[#1B2340]">{item.count}회</span>
                        </li>
                    ))}
                </ol>
            )}

            {/* 컨디션 분포 */}
            <h3 className="mt-[22px] text-[20px] font-bold leading-6 text-[#1B2340]">컨디션 분포</h3>
            <ul className="mt-[13px] grid grid-cols-5 gap-[13px]">
                {CONDITION_OPTIONS.map((option) => {
                    const count = distribution?.[option.value] ?? 0;
                    const highlighted = highlightedCondition === option.value;
                    return (
                        <li
                            key={option.value}
                            className={`flex h-[84px] flex-col items-center rounded-2xl pt-3 ${highlighted ? "bg-[#E5F8F2]" : "bg-[#F4F5F8]"}`}>
                            <span className={hasRecords ? "" : "opacity-40"}>
                                <ConditionIcon condition={option.value} size={30} />
                            </span>
                            <span className={`mt-[7px] text-[20px] font-bold leading-7 ${highlighted ? "text-[#00A98C]" : "text-[#1B2340]"}`}>
                                {count}일
                            </span>
                        </li>
                    );
                })}
            </ul>

            {/* TIP */}
            {/* mb-6: 아래 "오늘 증상 기록하기" 버튼과 최소 24px 간격 유지 */}
            <div className="mb-6 mt-[27px] rounded-[20px] border border-[#CFEFE7] bg-[#F1FBF8] px-[26px] pb-5 pt-6">
                <p className="flex items-center gap-2">
                    <span className="inline-flex h-[22px] shrink-0 items-center rounded-md bg-[#00C9A7] px-2 text-[13px] font-bold text-white">TIP</span>
                    <span className="break-keep text-[16px] font-bold leading-6 text-[#1B2340]">{tip.title}</span>
                </p>
                <p className="mt-2.5 break-keep text-[15px] leading-[22px] text-[#6B7280]">{tip.body}</p>
                <Link
                    href={HEALTH_GUIDE_HREF}
                    className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-boldtext-[#00A98C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]">
                    {tip.linkLabel}
                    <ArrowRight size={13} aria-hidden="true" />
                </Link>
            </div>

            {canWrite && <Link
                href={`/pregnancies/${pregnancyId}/symptoms/today`}
                className="mt-auto inline-flex h-[57px] w-full items-center justify-center rounded-full bg-[#00CBA8] text-[20px] font-bold text-white shadow-[0_10px_24px_rgb(0_203_168/0.25)] transition-colors hover:bg-[#00B898] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]">
                + 오늘 증상 기록하기
            </Link>}
        </aside>
    );
}
