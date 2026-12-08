import { ArrowDown, Check, ChevronDown } from "lucide-react";
import { SYMPTOM_OPTIONS } from "@/lib/symptom";
import { PERIOD_OPTIONS } from "@/lib/symptom-view";
import type { SymptomListItemDTO, SymptomType } from "@/types/symptom/symptom.type";
import SymptomEmptyState from "./SymptomEmptyState";
import SymptomListRow from "./SymptomListRow";

interface SymptomListPanelProps {
    pregnancyId: string;
    canWrite: boolean;
    todayKey: string;
    items: SymptomListItemDTO[];
    loading: boolean;
    errorMessage: string | null;
    hasAnyRecord: boolean; // 기간·증상 필터와 상관없이 기록이 하나라도 있는지
    selectedSymptoms: SymptomType[];
    periodValue: string;
    hasMore: boolean;
    loadingMore: boolean;
    deletingId: number | null;
    onToggleSymptom: (symptom: SymptomType) => void;
    onChangePeriod: (value: string) => void;
    onLoadMore: () => void;
    onDelete: (item: SymptomListItemDTO) => void;
}

// 왼쪽 카드 "나의 증상 기록": 증상 필터, 기간 선택, 날짜별 기록 목록, 이전 기록 더보기
export default function SymptomListPanel({
    pregnancyId, canWrite, todayKey, items, loading, errorMessage, hasAnyRecord, selectedSymptoms, periodValue,
    hasMore, loadingMore, deletingId, onToggleSymptom, onChangePeriod, onLoadMore, onDelete,
}: SymptomListPanelProps) {
    const showEmptyState = !loading && !errorMessage && !hasAnyRecord;

    return (
        <section aria-label="증상 기록" className="flex min-h-[970px] flex-col rounded-feed-lg border border-line bg-surface px-8.5 py-9">
            <h2 className="text-[40px] leading-[1.4] font-extrabold text-[#1B2340]">{canWrite ? "나의 증상 기록" : "증상 기록"}</h2>
            <p className="mt-2 text-[20px] text-mute">날짜별로 기록한 컨디션과 증상을 한눈에 확인해요</p>

            <div className="mt-8 flex items-start justify-between gap-6">
                <div className="flex max-w-[641px] flex-wrap gap-x-2 gap-y-2.5" role="group" aria-label="증상으로 거르기">
                    {SYMPTOM_OPTIONS.map((option) => {
                        const selected = selectedSymptoms.includes(option.value);
                        return (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                disabled={showEmptyState}
                                onClick={() => onToggleSymptom(option.value)}
                                className={`inline-flex h-[42px] items-center gap-[5px] rounded-full border px-[22px] text-[20px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C] ${
                                    selected
                                        ? "border-[#00C9A7] bg-[#00C9A7] font-semibold text-white"
                                        : "border-[#E2E5EC] bg-white font-medium text-[#3B4256] enabled:hover:border-[#00C9A7]"
                                }`}>
                                {selected && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                                {option.label}
                            </button>
                        );
                    })}
                </div>

                <label className="relative shrink-0">
                    <span className="sr-only">조회 기간</span>
                    <select
                        value={periodValue}
                        onChange={(event) => onChangePeriod(event.target.value)}
                        className="h-[42px] w-[160px] cursor-pointer appearance-none rounded-[10px] border border-[#E2E5EC] bg-white pl-[18px] pr-8 text-[20px] font-bold text-[#1B2340] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C]">
                        {PERIOD_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#7A8194]" aria-hidden="true" />
                </label>
            </div>

            {loading && <p className="mt-16 text-center text-[20px] text-[#A4AAB8]">증상 기록을 불러오고 있어요.</p>}
            {errorMessage && <p role="alert" className="mt-16 text-center text-[20px] text-[#C2415D]">{errorMessage}</p>}
            {showEmptyState && <SymptomEmptyState pregnancyId={pregnancyId} canWrite={canWrite} />}

            {!loading && !errorMessage && hasAnyRecord && items.length === 0 && (
                <p className="mt-16 text-center text-[20px] text-[#A4AAB8]">선택한 조건에 맞는 증상 기록이 없어요.</p>
            )}

            {items.length > 0 && (
                <ul className="mt-6 flex flex-col gap-[13px]">
                    {items.map((item) => (
                        <SymptomListRow
                            key={item.id}
                            pregnancyId={pregnancyId}
                            canWrite={canWrite}
                            item={item}
                            isToday={item.record_date === todayKey}
                            deleting={deletingId === item.id}
                            onDelete={onDelete}
                        />
                    ))}
                </ul>
            )}

            {hasMore && (
                <button
                    type="button"
                    onClick={onLoadMore}
                    disabled={loadingMore}
                    className="mx-auto mt-[44px] inline-flex items-center gap-1.5 text-[20px] font-bold text-[#00A98C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C] disabled:opacity-60">
                    {loadingMore ? "불러오고 있어요" : "이전 기록 더보기"}
                    <ArrowDown size={14} strokeWidth={2.5} aria-hidden="true" />
                </button>
            )}
        </section>
    );
}
