"use client";

import { buildMonthCells, formatSymptoms, WEEKDAY_LABELS } from "@/lib/calender";
import type {
    CalenderFilter,
    CalenderPrenatalRecordDTO,
    CalenderScheduleResponseDTO,
    CalenderSymptomRecordDTO,
} from "@/types/calender/calender.type";
import { CALENDAR_KINDS, FOCUS_RING, type CalendarKind } from "./calendarKinds";

interface CalendarGridProps {
    year: number;
    month: number;
    selectedKey: string;
    todayKey: string;
    filter: CalenderFilter;
    schedulesByDate: Map<string, CalenderScheduleResponseDTO[]>;
    recordsByDate: Map<string, CalenderPrenatalRecordDTO[]>;
    symptomsByDate: Map<string, CalenderSymptomRecordDTO[]>;
    loading: boolean;
    onSelect: (dateKey: string) => void;
}

interface CellItem {
    id: string;
    kind: CalendarKind;
    label: string;
}

const MAX_VISIBLE_ITEMS = 3;

// 칸에 보여줄 항목을 고릅니다. 종류마다 먼저 1개씩 넣고, 남은 자리는 우선순위가 높은 종류부터 채웁니다.
// 예) 세 종류가 모두 있으면 1/1/1, 두 종류이고 합이 4개 이상이면 우선순위가 높은 쪽 2개 + 나머지 1개.
const pickVisibleItems = (groups: CellItem[][]): CellItem[] => {
    const counts = groups.map(() => 0);
    let remaining = MAX_VISIBLE_ITEMS;
    while (remaining > 0) {
        const round = Math.min(...counts.filter((_, index) => counts[index] < groups[index].length));
        const index = counts.findIndex((count, i) => count === round && count < groups[i].length);
        if (index === -1) break;
        counts[index] += 1;
        remaining -= 1;
    }
    return groups.flatMap((group, index) => group.slice(0, counts[index]));
};

const weekdayColor = (index: number) => (index === 0 ? "text-warning" : index === 6 ? "text-cat-pregnancy" : "text-mute");
const dayColor = (index: number) => (index === 0 ? "text-warning" : index === 6 ? "text-cat-pregnancy" : "text-ink");

export default function CalendarGrid({
    year,
    month,
    selectedKey,
    todayKey,
    filter,
    schedulesByDate,
    recordsByDate,
    symptomsByDate,
    loading,
    onSelect,
}: CalendarGridProps) {
    const cells = buildMonthCells(year, month);
    const show = (kind: CalendarKind) => filter === "all" || filter === kind;

    // 종류별 목록을 우선순위(일정 → 진료기록 → 증상일지) 순서로 돌려줍니다.
    const groupsOf = (key: string): CellItem[][] => [
        show("schedule")
            ? (schedulesByDate.get(key) ?? []).map((schedule): CellItem => ({ id: `s-${schedule.id}`, kind: "schedule", label: schedule.calender_schedule_title }))
            : [],
        show("record")
            ? (recordsByDate.get(key) ?? []).map((record): CellItem => ({ id: `r-${record.id}`, kind: "record", label: record.pren_record_title }))
            : [],
        show("symptom")
            ? (symptomsByDate.get(key) ?? []).map((symptom): CellItem => ({ id: `y-${symptom.id}`, kind: "symptom", label: formatSymptoms(symptom.symptoms) }))
            : [],
    ];

    return (
        <div aria-busy={loading}>
            <div className="mb-2 grid grid-cols-7" aria-hidden="true">
                {WEEKDAY_LABELS.map((label, index) => (
                    <div key={label} className={`py-2.5 text-center text-small font-bold ${weekdayColor(index)}`}>{label}</div>
                ))}
            </div>

            <div role="group" aria-label={`${year}년 ${month}월`} className="grid grid-cols-7 overflow-hidden rounded-feed-lg border-t border-l border-line">
                {cells.map((cell, index) => {
                    const groups = groupsOf(cell.key);
                    const total = groups.reduce((sum, group) => sum + group.length, 0);
                    const visible = pickVisibleItems(groups);
                    const hidden = total - visible.length;
                    const selected = cell.key === selectedKey;
                    const today = cell.key === todayKey;
                    const column = index % 7;

                    return (
                        <button
                            key={cell.key}
                            type="button"
                            aria-pressed={selected}
                            aria-label={`${cell.key.slice(5, 7).replace(/^0/, "")}월 ${cell.day}일${total > 0 ? `, 기록 ${total}건` : ""}`}
                            onClick={() => onSelect(cell.key)}
                            className={`flex min-h-30.5 flex-col items-stretch gap-1 border-r border-b border-line p-2.5 text-left transition-colors ${
                                selected ? "relative z-1 -m-px border border-brand bg-brand-subtle" : "bg-surface hover:bg-surface-alt"
                            } ${FOCUS_RING}`}>
                            <span className="flex items-center justify-between">
                            <span
                                className={`flex size-7 items-center justify-center rounded-pill text-[15px] font-bold ${
                                    selected
                                        ? "bg-brand text-white"
                                        : !cell.inMonth
                                          ? "text-mute-light"
                                          : today
                                            ? "text-brand-text"
                                            : dayColor(column)
                                }`}>
                                {cell.day}
                            </span>
                            {hidden > 0 && (
                                <span className="pr-0.5 text-caption font-bold text-mute" aria-hidden="true">+{hidden}</span>
                            )}
                            </span>
                            {visible.map((item) => (
                                <span
                                    key={item.id}
                                    className={`block truncate rounded-sm border-l-2 px-1.5 py-0.5 text-[11px] leading-[1.4] font-bold text-ink ${CALENDAR_KINDS[item.kind].bar} ${CALENDAR_KINDS[item.kind].cellBg} ${cell.inMonth ? "" : "opacity-60"}`}>
                                    {item.label}
                                </span>
                            ))}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
