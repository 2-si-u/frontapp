"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, ChevronRight, Pencil, X } from "lucide-react";
import { formatDayTitle, formatSymptoms, formatTimeLabel, kstDateKey } from "@/lib/calender";
import type {
    CalenderDayResponseDTO,
    CalenderFilter,
    CalenderScheduleResponseDTO,
} from "@/types/calender/calender.type";
import { CALENDAR_KINDS, FOCUS_RING, type CalendarKind } from "./calendarKinds";
import ModalFrame from "./ModalFrame";

interface DayDetailModalProps {
    pregnancyId: string;
    dateKey: string;
    isToday: boolean;
    gestation: string | null;
    filter: CalenderFilter;
    day: CalenderDayResponseDTO | undefined;
    loading: boolean;
    error: boolean;
    monthSchedules: CalenderScheduleResponseDTO[];
    canWrite: boolean;
    onRetry: () => void;
    onSelectDate: (dateKey: string) => void;
    onSelectSchedule: (schedule: CalenderScheduleResponseDTO) => void;
    onShowAll: () => void;
    onAdd: () => void;
    onClose: () => void;
}

const MONTH_SCHEDULE_LIMIT = 3;
// 종류별로 이 개수를 넘으면 목록 안에서 스크롤합니다. 목록 높이(max-h-46)는 항목 3개(h-14 × 3 + 간격 8 × 2) 기준입니다.
const SECTION_VISIBLE_COUNT = 3;
const itemBoxClass = "flex h-14 items-center gap-2.5 rounded-feed-md border border-l-4 px-3 text-left";

function KindChip({ kind }: { kind: CalendarKind }) {
    const { label, chip } = CALENDAR_KINDS[kind];
    return <span className={`shrink-0 rounded-feed-md px-2 py-0.5 text-[20px] font-bold ${chip}`}>{label}</span>;
}

function KindSection({ kind, count, onShowAll, children }: { kind: CalendarKind; count: number; onShowAll?: () => void; children: ReactNode }) {
    const { label, dot } = CALENDAR_KINDS[kind];
    return (
        <section>
            <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-[20px] font-bold">
                    <span className={`size-2 rounded-pill ${dot}`} aria-hidden="true" />
                    {label}
                </h3>
                <span className="text-[20px] text-mute">
                    {count}건
                    {onShowAll && count > 0 && (
                        <>
                            {" · "}
                            <button type="button" onClick={onShowAll} className={`text-mute underline-offset-2 hover:text-brand-text hover:underline ${FOCUS_RING}`}>
                                전체보기
                            </button>
                        </>
                    )}
                </span>
            </div>
            {count > 0 && (
                <ul
                    className="mt-2 max-h-46 space-y-2 overflow-y-auto"
                    tabIndex={count > SECTION_VISIBLE_COUNT ? 0 : undefined}
                    aria-label={`${label} 목록`}>
                    {children}
                </ul>
            )}
        </section>
    );
}

export default function DayDetailModal({
    pregnancyId,
    dateKey,
    isToday,
    gestation,
    filter,
    day,
    loading,
    error,
    monthSchedules,
    canWrite,
    onRetry,
    onSelectDate,
    onSelectSchedule,
    onShowAll,
    onAdd,
    onClose,
}: DayDetailModalProps) {
    const base = `/pregnancies/${pregnancyId}`;
    const schedules = day?.schedules ?? [];
    const records = day?.prenatal_records ?? [];
    const symptoms = day?.symptom_records ?? [];
    const total = schedules.length + records.length + symptoms.length;
    const show = (kind: CalendarKind) => filter === "all" || filter === kind;
    const upcoming = monthSchedules.slice(0, MONTH_SCHEDULE_LIMIT);

    return (
        <ModalFrame label="일정 상세" widthClass="w-160" onClose={onClose}>
            <div className="flex items-center justify-between border-b border-line pb-4">
                <h2 className="text-[26px] leading-[1.4] font-extrabold">일정 상세</h2>
                <div className="flex items-center gap-3">
                    {isToday && (
                        <span className="inline-flex items-center gap-1.5 rounded-pill bg-brand-subtle px-3 py-1.5 text-[20px] font-bold text-brand-text">
                            <CheckCircle2 size={14} aria-hidden="true" />
                            오늘
                        </span>
                    )}
                    <button type="button" onClick={onClose} aria-label="닫기" className={`text-mute hover:text-ink ${FOCUS_RING}`}>
                        <X size={24} aria-hidden="true" />
                    </button>
                </div>
            </div>

            <h3 className="mt-5 text-[26px] leading-[1.4] font-extrabold">{formatDayTitle(dateKey)}</h3>
            <p className="mt-1.5 text-[20px] text-mute">
                {gestation ? `${gestation} · ` : ""}
                {day ? `일정 ${total}개` : " "}
            </p>

            <div className="mt-6 space-y-6" aria-busy={loading} aria-live="polite">
                {loading && <p className="text-[20px] text-mute">불러오고 있어요.</p>}
                {error && (
                    <div role="alert" className="text-[20px] text-mute">
                        불러오지 못했어요.{" "}
                        <button type="button" onClick={onRetry} className={`font-bold text-brand-text underline ${FOCUS_RING}`}>다시 시도</button>
                    </div>
                )}

                {day && show("schedule") && (
                    <KindSection kind="schedule" count={schedules.length} onShowAll={onShowAll}>
                        {schedules.map((schedule) => (
                            <li key={schedule.id}>
                                <button
                                    type="button"
                                    onClick={() => canWrite ? onSelectSchedule(schedule) : onShowAll()}
                                    className={`${itemBoxClass} w-full ${CALENDAR_KINDS.schedule.bar} ${CALENDAR_KINDS.schedule.cellBg} hover:brightness-97 ${FOCUS_RING}`}>
                                    <KindChip kind="schedule" />
                                    <span className="min-w-0 flex-1 truncate text-[20px] font-bold">{schedule.calender_schedule_title}</span>
                                    <span className="shrink-0 text-[20px] text-mute">
                                        {schedule.calender_place ? `${schedule.calender_place} · ` : ""}
                                        {formatTimeLabel(schedule.calender_schedule_time)}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </KindSection>
                )}

                {day && show("record") && (
                    <KindSection kind="record" count={records.length}>
                        {records.map((record) => (
                            <li key={record.id}>
                                <Link
                                    href={`${base}/records/${record.id}`}
                                    className={`${itemBoxClass} ${CALENDAR_KINDS.record.bar} ${CALENDAR_KINDS.record.cellBg} hover:brightness-97 ${FOCUS_RING}`}>
                                    <KindChip kind="record" />
                                    <span className="min-w-0 flex-1 truncate text-[20px] font-bold">{record.pren_record_title}</span>
                                    <ChevronRight size={16} className="shrink-0 text-mute" aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </KindSection>
                )}

                {day && show("symptom") && (
                    <KindSection kind="symptom" count={symptoms.length}>
                        {symptoms.map((symptom) => (
                            <li key={symptom.id}>
                                <Link
                                    href={`${base}/symptoms/${symptom.id}`}
                                    className={`${itemBoxClass} ${CALENDAR_KINDS.symptom.bar} ${CALENDAR_KINDS.symptom.cellBg} hover:brightness-97 ${FOCUS_RING}`}>
                                    <KindChip kind="symptom" />
                                    <span className="min-w-0 flex-1 truncate text-[20px] font-bold">{formatSymptoms(symptom.symptoms)}</span>
                                    <ChevronRight size={16} className="shrink-0 text-mute" aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </KindSection>
                )}

                {day && total === 0 && <p className="text-[20px] text-mute">이 날은 기록된 내용이 없어요.</p>}
            </div>

            <section className="mt-8">
                <h3 className="text-[20px] font-bold">이번 달 주요 일정</h3>
                {upcoming.length === 0 ? (
                    <p className="mt-2 text-[20px] text-mute">이번 달 등록된 일정이 없어요.</p>
                ) : (
                    <ul className="mt-2">
                        {upcoming.map((schedule) => {
                            const dateOfSchedule = kstDateKey(schedule.calender_schedule_time);
                            const active = dateOfSchedule === dateKey;
                            return (
                                <li key={schedule.id} className="border-b border-line last:border-b-0">
                                    <button
                                        type="button"
                                        onClick={() => onSelectDate(dateOfSchedule)}
                                        className={`flex w-full items-center gap-2.5 py-2.5 text-left text-[20px] ${active ? "font-bold text-ink" : "text-mute"} ${FOCUS_RING}`}>
                                        <span className={`size-1.5 shrink-0 rounded-pill ${active ? "bg-brand" : "bg-line"}`} aria-hidden="true" />
                                        <span className="shrink-0">{formatDayTitle(dateOfSchedule)}</span>
                                        <span className="ml-auto min-w-0 truncate">{schedule.calender_schedule_title}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {canWrite && <button
                type="button"
                onClick={onAdd}
                className={`mt-8 flex h-15 w-full items-center justify-center gap-2 rounded-pill bg-brand text-[20px] font-bold text-white hover:bg-brand-hover ${FOCUS_RING}`}>
                <Pencil size={16} aria-hidden="true" />
                일정 추가
            </button>}
        </ModalFrame>
    );
}
