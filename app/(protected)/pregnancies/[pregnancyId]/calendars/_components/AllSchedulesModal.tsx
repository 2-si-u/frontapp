"use client";

import { ChevronRight, X } from "lucide-react";
import { formatDayTitle, formatTimeLabel } from "@/lib/calender";
import type { CalenderScheduleResponseDTO } from "@/types/calender/calender.type";
import { CALENDAR_KINDS, FOCUS_RING } from "./calendarKinds";
import ModalFrame from "./ModalFrame";

interface AllSchedulesModalProps {
    dateKey: string;
    gestation: string | null;
    totalCount: number;
    schedules: CalenderScheduleResponseDTO[];
    readOnly: boolean;
    onSelect: (schedule: CalenderScheduleResponseDTO) => void;
    onClose: () => void;
}

const kind = CALENDAR_KINDS.schedule;
// 일정이 이 개수를 넘으면 목록 안에서 스크롤합니다. 목록 높이(max-h-137)는 항목 5개(h-25 × 5 + 간격 12 × 4) 기준입니다.
const VISIBLE_COUNT = 5;

export default function AllSchedulesModal({ dateKey, gestation, totalCount, schedules, readOnly, onSelect, onClose }: AllSchedulesModalProps) {
    return (
        <ModalFrame label="일정 전체보기" onClose={onClose}>
            <div className="flex items-center justify-between border-b border-line pb-4">
                <h2 className="text-2xl font-extrabold">일정 전체보기</h2>
                <button type="button" onClick={onClose} aria-label="닫기" className={`text-mute hover:text-ink ${FOCUS_RING}`}>
                    <X size={24} aria-hidden="true" />
                </button>
            </div>

            <h3 className="mt-5 text-2xl font-extrabold">{formatDayTitle(dateKey)}</h3>
            <p className="mt-1.5 text-[20px] text-mute">
                {gestation ? `${gestation} · ` : ""}일정 {totalCount}개
            </p>

            <div className="mt-5 flex items-center justify-between">
                <h4 className="flex items-center gap-2 text-[20px] font-bold">
                    <span className={`size-2 rounded-pill ${kind.dot}`} aria-hidden="true" />
                    {kind.label}
                </h4>
                <span className="text-[20px] text-mute">{schedules.length}건</span>
            </div>

            <ul className="mt-3 max-h-137 space-y-3 overflow-y-auto" tabIndex={schedules.length > VISIBLE_COUNT ? 0 : undefined} aria-label="일정 목록">
                {schedules.map((schedule) => (
                    <li key={schedule.id}>
                        <button
                            type="button"
                            disabled={readOnly}
                            onClick={() => onSelect(schedule)}
                            className={`flex h-25 w-full items-center gap-3 rounded-feed-lg border border-l-4 ${kind.bar} ${kind.cellBg} px-4 py-3.5 text-left enabled:hover:brightness-97 ${FOCUS_RING}`}>
                            <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-3">
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span className={`shrink-0 rounded-feed-md px-2 py-0.5 text-[20px] font-bold ${kind.chip}`}>{kind.label}</span>
                                        <span className="truncate text-[20px] font-bold">{schedule.calender_schedule_title}</span>
                                    </span>
                                    <span className="shrink-0 text-[20px] font-bold">{formatTimeLabel(schedule.calender_schedule_time)}</span>
                                </span>
                                {schedule.calender_place && <span className="mt-1.5 block truncate text-[20px] text-mute">{schedule.calender_place}</span>}
                                {schedule.calender_schedule_memo && <span className="mt-1 block truncate text-[20px]">{schedule.calender_schedule_memo}</span>}
                            </span>
                            {!readOnly && <ChevronRight size={16} className="shrink-0 text-mute" aria-hidden="true" />}
                        </button>
                    </li>
                ))}
            </ul>
        </ModalFrame>
    );
}
