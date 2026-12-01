"use client";

import { buildMonthCells, WEEKDAY_LABELS } from "@/lib/calender";
import type { CalenderFilter, CalenderScheduleResponseDTO } from "@/types/calender/calender.type";
import { CALENDAR_KINDS, FOCUS_RING, type CalendarKind } from "./calendarKinds";

interface CalendarGridProps {
    year: number;
    month: number;
    selectedKey: string;
    todayKey: string;
    filter: CalenderFilter;
    schedulesByDate: Map<string, CalenderScheduleResponseDTO[]>;
    recordDates: Set<string>;
    symptomDates: Set<string>;
    loading: boolean;
    onSelect: (dateKey: string) => void;
}

interface CellItem {
    id: string;
    kind: CalendarKind;
    label: string;
}

const MAX_VISIBLE_ITEMS = 3;

const weekdayColor = (index: number) => (index === 0 ? "text-warning" : index === 6 ? "text-cat-pregnancy" : "text-mute");
const dayColor = (index: number) => (index === 0 ? "text-warning" : index === 6 ? "text-cat-pregnancy" : "text-ink");

export default function CalendarGrid({
    year,
    month,
    selectedKey,
    todayKey,
    filter,
    schedulesByDate,
    recordDates,
    symptomDates,
    loading,
    onSelect,
}: CalendarGridProps) {
    const cells = buildMonthCells(year, month);
    const show = (kind: CalendarKind) => filter === "all" || filter === kind;

    const itemsOf = (key: string): CellItem[] => {
        const items: CellItem[] = [];
        if (show("schedule")) {
            for (const schedule of schedulesByDate.get(key) ?? []) {
                items.push({ id: `s-${schedule.id}`, kind: "schedule", label: schedule.calender_schedule_title });
            }
        }
        if (show("record") && recordDates.has(key)) items.push({ id: "record", kind: "record", label: "진료기록" });
        if (show("symptom") && symptomDates.has(key)) items.push({ id: "symptom", kind: "symptom", label: "증상 일지 기록" });
        return items;
    };

    return (
        <div aria-busy={loading}>
            <div className="mb-2 grid grid-cols-7" aria-hidden="true">
                {WEEKDAY_LABELS.map((label, index) => (
                    <div key={label} className={`py-2 text-center text-small font-bold ${weekdayColor(index)}`}>{label}</div>
                ))}
            </div>

            <div role="group" aria-label={`${year}년 ${month}월`} className="grid grid-cols-7 overflow-hidden rounded-feed-lg border-t border-l border-line">
                {cells.map((cell, index) => {
                    const items = itemsOf(cell.key);
                    const overflow = items.length > MAX_VISIBLE_ITEMS;
                    const visible = overflow ? items.slice(0, MAX_VISIBLE_ITEMS - 1) : items;
                    const selected = cell.key === selectedKey;
                    const today = cell.key === todayKey;
                    const column = index % 7;

                    return (
                        <button
                            key={cell.key}
                            type="button"
                            aria-pressed={selected}
                            aria-label={`${cell.key.slice(5, 7).replace(/^0/, "")}월 ${cell.day}일${items.length > 0 ? `, 기록 ${items.length}건` : ""}`}
                            onClick={() => onSelect(cell.key)}
                            className={`flex min-h-27.5 flex-col items-stretch gap-1 border-r border-b border-line p-2 text-left transition-colors ${
                                selected ? "relative z-1 -m-px border border-brand bg-brand-subtle" : "bg-surface hover:bg-surface-alt"
                            } ${FOCUS_RING}`}>
                            <span
                                className={`flex size-6 items-center justify-center rounded-pill text-small font-bold ${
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
                            {visible.map((item) => (
                                <span
                                    key={item.id}
                                    className={`block truncate rounded-sm border-l-2 px-1.5 py-0.5 text-micro font-bold text-ink ${CALENDAR_KINDS[item.kind].bar} ${CALENDAR_KINDS[item.kind].cellBg} ${cell.inMonth ? "" : "opacity-60"}`}>
                                    {item.label}
                                </span>
                            ))}
                            {overflow && (
                                <span className="px-1.5 text-micro font-bold text-mute">+{items.length - visible.length}개 더보기</span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
