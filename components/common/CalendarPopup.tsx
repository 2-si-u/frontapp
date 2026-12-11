"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;
// 연도 목록에 보여줄 과거 연도 수입니다(최대 날짜의 연도부터 100년 전까지).
const YEAR_RANGE = 100;

type CalendarMode = "day" | "month" | "year";

interface CalendarPopupProps {
    selected: Date | null;
    onSelect: (date: Date) => void;
    /** 선택 가능한 마지막 날짜입니다. 기본값은 오늘이며, 이후 날짜는 비활성화됩니다. */
    maxDate?: Date;
    /** 선택 가능한 첫 날짜입니다. 지정하면 이전 날짜는 비활성화되고 연도 목록도 이 연도까지만 보여줍니다. */
    minDate?: Date;
}

const navButton =
    "flex size-8 items-center justify-center rounded-full text-mute hover:bg-surface-alt disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";
const titleButton = "rounded-lg px-2 py-1 text-[15px] font-bold hover:bg-surface-alt";
const cellButton = "h-11 rounded-xl text-[13.5px] disabled:cursor-default";

// 임신 등록 화면(pregnancies/new)의 마지막 생리 시작일 달력과 같은 디자인의 날짜 선택 팝업입니다.
// 열리면 연도 선택 → 월 선택 → 일 선택 순서로 진행합니다.
// 일 선택 화면의 제목을 누르면 월 선택, 월 선택 화면의 연도를 누르면 연도 선택으로 되돌아갈 수 있습니다.
// 열릴 때만 마운트되므로 현재 시각은 prerender가 아니라 마운트 시점에 읽습니다.
// 위치(absolute)와 열고 닫는 동작은 호출하는 쪽에서 감싸 주세요.
export default function CalendarPopup({ selected, onSelect, maxDate, minDate }: CalendarPopupProps) {
    const [today] = useState(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    });
    const [viewDate, setViewDate] = useState<Date>(selected ?? today);
    // 열면 연도 → 월 → 일 순서로 고르게 합니다.
    const [mode, setMode] = useState<CalendarMode>("year");

    const limit = maxDate ?? today;
    const viewY = viewDate.getFullYear();
    const viewM = viewDate.getMonth();
    // 최대 날짜의 연도부터 과거 방향으로 YEAR_RANGE년 전까지, 최신 연도가 위에 오도록 나열합니다.
    const years = Array.from({ length: YEAR_RANGE + 1 }, (_, k) => limit.getFullYear() - k).filter(
        (y) => !minDate || y >= minDate.getFullYear(),
    );
    const yearListRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (mode !== "year") return;
        const list = yearListRef.current;
        const current = list?.querySelector<HTMLElement>("[data-current]");
        if (list && current) list.scrollTop = current.offsetTop - list.clientHeight / 2 + current.clientHeight / 2;
    }, [mode]);

    const firstDay = new Date(viewY, viewM, 1).getDay();
    const daysInMonth = new Date(viewY, viewM + 1, 0).getDate();

    const shiftMonth = (offset: number) => {
        setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
    };
    const shiftYear = (offset: number) => {
        setViewDate((prev) => new Date(prev.getFullYear() + offset, prev.getMonth(), 1));
    };

    const openMonthMode = () => setMode("month");
    const openYearMode = () => setMode("year");

    return (
        <div className="box-border w-80 rounded-[20px] border border-line bg-surface px-4.5 pt-4.5 pb-4 shadow-[0_12px_32px_rgb(20_30_50/0.12)]">
            {mode === "day" && (
                <>
                    <div className="mb-3 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => shiftMonth(-1)}
                            disabled={!!minDate && new Date(viewY, viewM, 0) < minDate}
                            aria-label="이전 달"
                            className={navButton}>
                            <ChevronLeft size={16} />
                        </button>
                        <button type="button" onClick={openMonthMode} aria-label="연·월 선택" className={titleButton}>
                            {`${viewY}년 ${viewM + 1}월`}
                        </button>
                        <button type="button" onClick={() => shiftMonth(1)} aria-label="다음 달" className={navButton}>
                            <ChevronRight size={16} />
                        </button>
                    </div>
                    <div className="grid grid-cols-7 gap-y-0.5">
                        {WEEKDAYS.map((w, k) => (
                            <span
                                key={w}
                                className={`flex h-7 items-center justify-center text-xs ${
                                    k === 0 ? "text-destructive" : "text-mute-light"
                                }`}>
                                {w}
                            </span>
                        ))}
                        {Array.from({ length: firstDay }, (_, k) => (
                            <span key={`blank-${k}`} />
                        ))}
                        {Array.from({ length: daysInMonth }, (_, k) => {
                            const n = k + 1;
                            const d = new Date(viewY, viewM, n);
                            const isSelected = selected?.getTime() === d.getTime();
                            const isToday = d.getTime() === today.getTime();
                            const isDisabled = d > limit || (!!minDate && d < minDate);
                            const isSunday = d.getDay() === 0;

                            const tone = isSelected
                                ? "bg-primary font-bold text-primary-foreground"
                                : isDisabled
                                  ? "text-mute-light/50"
                                  : isToday
                                    ? "font-bold text-brand-text ring-1 ring-primary/50 ring-inset"
                                    : isSunday
                                      ? "text-destructive"
                                      : "text-ink";

                            return (
                                <button
                                    key={n}
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => onSelect(d)}
                                    className={`h-9.5 rounded-full text-[13.5px] disabled:cursor-default ${tone}`}>
                                    {n}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}

            {mode === "month" && (
                <>
                    <div className="mb-3 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => shiftYear(-1)}
                            disabled={!!minDate && viewY <= minDate.getFullYear()}
                            aria-label="이전 해"
                            className={navButton}>
                            <ChevronLeft size={16} />
                        </button>
                        <button type="button" onClick={openYearMode} aria-label="연도 선택" className={titleButton}>
                            {`${viewY}년`}
                        </button>
                        <button
                            type="button"
                            onClick={() => shiftYear(1)}
                            disabled={viewY >= limit.getFullYear()}
                            aria-label="다음 해"
                            className={navButton}>
                            <ChevronRight size={16} />
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-y-1.5">
                        {Array.from({ length: 12 }, (_, m) => {
                            const isDisabled =
                                new Date(viewY, m, 1) > limit || (!!minDate && new Date(viewY, m + 1, 0) < minDate);
                            const isCurrent = m === viewM;
                            return (
                                <button
                                    key={m}
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => {
                                        setViewDate(new Date(viewY, m, 1));
                                        setMode("day");
                                    }}
                                    className={`${cellButton} ${
                                        isCurrent
                                            ? "bg-primary font-bold text-primary-foreground"
                                            : isDisabled
                                              ? "text-mute-light/50"
                                              : "text-ink hover:bg-surface-alt"
                                    }`}>
                                    {`${m + 1}월`}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}

            {mode === "year" && (
                <>
                    <div className="mb-3 flex h-8 items-center justify-center">
                        <span className="text-[15px] font-bold">연도 선택</span>
                    </div>
                    {/* 위아래로 스크롤해서 연도를 고릅니다. 열리면 선택된 연도가 가운데 보이도록 스크롤합니다. */}
                    <div ref={yearListRef} className="relative grid max-h-47 grid-cols-3 gap-y-1.5 overflow-y-auto">
                        {years.map((y) => {
                            const isCurrent = y === viewY;
                            return (
                                <button
                                    key={y}
                                    data-current={isCurrent || undefined}
                                    type="button"
                                    onClick={() => {
                                        // 선택한 연도의 월이 최대 날짜를 넘으면 마지막으로 선택 가능한 달로 맞춥니다.
                                        let month = Math.min(viewM, y === limit.getFullYear() ? limit.getMonth() : 11);
                                        if (minDate && y === minDate.getFullYear()) month = Math.max(month, minDate.getMonth());
                                        setViewDate(new Date(y, month, 1));
                                        setMode("month");
                                    }}
                                    className={`${cellButton} ${
                                        isCurrent
                                            ? "bg-primary font-bold text-primary-foreground"
                                            : "text-ink hover:bg-surface-alt"
                                    }`}>
                                    {y}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}
