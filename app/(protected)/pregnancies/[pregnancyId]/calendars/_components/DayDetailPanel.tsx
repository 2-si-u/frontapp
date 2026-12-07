"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, Pencil } from "lucide-react";
import { formatDayTitle, formatSymptoms, formatTimeLabel, kstDateKey } from "@/lib/calender";
import type {
    CalenderDayResponseDTO,
    CalenderFilter,
    CalenderScheduleResponseDTO,
} from "@/types/calender/calender.type";
import { CALENDAR_KINDS, FOCUS_RING, type CalendarKind } from "./calendarKinds";

interface DayDetailPanelProps {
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
}

const MONTH_SCHEDULE_LIMIT = 3;
const SECTION_ITEM_LIMIT = 1;
const itemBoxClass = "flex items-center gap-2 rounded-feed-md border border-l-4 px-2.5 py-2.5 text-left";

function SectionHeader({ kind, count, onShowAll }: { kind: CalendarKind; count: number; onShowAll?: () => void }) {
    const { label, dot } = CALENDAR_KINDS[kind];
    return (
        <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold">
                <span className={`size-2 rounded-pill ${dot}`} aria-hidden="true" />
                {label}
            </h3>
            <span className="text-caption text-mute">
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
    );
}

function KindChip({ kind }: { kind: CalendarKind }) {
    const { label, chip } = CALENDAR_KINDS[kind];
    return <span className={`shrink-0 rounded-feed-md px-2 py-0.5 text-caption font-bold ${chip}`}>{label}</span>;
}

export default function DayDetailPanel({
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
}: DayDetailPanelProps) {
    const base = `/pregnancies/${pregnancyId}`;
    const schedules = day?.schedules ?? [];
    const records = day?.prenatal_records ?? [];
    const symptoms = day?.symptom_records ?? [];
    const total = schedules.length + records.length + symptoms.length;
    const show = (kind: CalendarKind) => filter === "all" || filter === kind;
    const upcoming = monthSchedules.slice(0, MONTH_SCHEDULE_LIMIT);

    return (
        <aside aria-label="일정 상세" className="flex flex-col rounded-feed-lg border border-line bg-surface p-6.5">
            <div className="flex items-center justify-between border-b border-line pb-4">
                <h2 className="text-[26px] leading-[1.4] font-extrabold">일정 상세</h2>
                {isToday && (
                    <span className="inline-flex items-center gap-1.5 rounded-pill bg-brand-subtle px-3 py-1.5 text-caption font-bold text-brand-text">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        오늘
                    </span>
                )}
            </div>

            <h3 className="mt-5 text-[26px] leading-[1.4] font-extrabold">{formatDayTitle(dateKey)}</h3>
            <p className="mt-1.5 text-small text-mute">
                {gestation ? `${gestation} · ` : ""}
                {day ? `일정 ${total}개` : " "}
            </p>

            <div className="mt-5 space-y-5" aria-busy={loading} aria-live="polite">
                {loading && <p className="text-small text-mute">불러오고 있어요.</p>}
                {error && (
                    <div role="alert" className="text-small text-mute">
                        불러오지 못했어요.{" "}
                        <button type="button" onClick={onRetry} className={`font-bold text-brand-text underline ${FOCUS_RING}`}>다시 시도</button>
                    </div>
                )}

                {day && show("schedule") && (
                    <section>
                        <SectionHeader kind="schedule" count={schedules.length} onShowAll={onShowAll} />
                        <ul className="mt-2 space-y-2">
                            {schedules.slice(0, SECTION_ITEM_LIMIT).map((schedule) => (
                                <li key={schedule.id}>
                                    <button
                                        type="button"
                                        onClick={() => canWrite ? onSelectSchedule(schedule) : onShowAll()}
                                        className={`${itemBoxClass} w-full ${CALENDAR_KINDS.schedule.bar} ${CALENDAR_KINDS.schedule.cellBg} hover:brightness-97 ${FOCUS_RING}`}>
                                        <KindChip kind="schedule" />
                                        <span className="min-w-0 flex-1 truncate text-small font-bold">{schedule.calender_schedule_title}</span>
                                        <span className="shrink-0 text-caption text-mute">
                                            {schedule.calender_place ? `${schedule.calender_place} · ` : ""}
                                            {formatTimeLabel(schedule.calender_schedule_time)}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {day && show("record") && (
                    <section>
                        <SectionHeader kind="record" count={records.length} />
                        <ul className="mt-2 space-y-2">
                            {records.slice(0, SECTION_ITEM_LIMIT).map((record) => (
                                <li key={record.id}>
                                    <Link
                                        href={`${base}/records/${record.id}`}
                                        className={`${itemBoxClass} ${CALENDAR_KINDS.record.bar} ${CALENDAR_KINDS.record.cellBg} hover:brightness-97 ${FOCUS_RING}`}>
                                        <KindChip kind="record" />
                                        <span className="min-w-0 flex-1 truncate text-small font-bold">{record.pren_record_title}</span>
                                        <ChevronRight size={14} className="shrink-0 text-mute" aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {day && show("symptom") && (
                    <section>
                        <SectionHeader kind="symptom" count={symptoms.length} />
                        <ul className="mt-2 space-y-2">
                            {symptoms.slice(0, SECTION_ITEM_LIMIT).map((symptom) => (
                                <li key={symptom.id}>
                                    <Link
                                        href={`${base}/symptoms/${symptom.id}`}
                                        className={`${itemBoxClass} ${CALENDAR_KINDS.symptom.bar} ${CALENDAR_KINDS.symptom.cellBg} hover:brightness-97 ${FOCUS_RING}`}>
                                        <KindChip kind="symptom" />
                                        <span className="min-w-0 flex-1 truncate text-small font-bold">{formatSymptoms(symptom.symptoms)}</span>
                                        <ChevronRight size={14} className="shrink-0 text-mute" aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {day && total === 0 && <p className="text-small text-mute">이 날은 기록된 내용이 없어요.</p>}
            </div>

            <section className="mt-6">
                <h3 className="text-base font-bold">이번 달 주요 일정</h3>
                {upcoming.length === 0 ? (
                    <p className="mt-2 text-small text-mute">이번 달 등록된 일정이 없어요.</p>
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
                                        className={`flex w-full items-center gap-2.5 py-2 text-left text-small ${active ? "font-bold text-ink" : "text-mute"} ${FOCUS_RING}`}>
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
                className={`mt-8 flex h-15 w-full items-center justify-center gap-2 rounded-pill bg-brand text-title font-bold text-white hover:bg-brand-hover ${FOCUS_RING}`}>
                <Pencil size={16} aria-hidden="true" />
                일정 추가
            </button>}
        </aside>
    );
}
