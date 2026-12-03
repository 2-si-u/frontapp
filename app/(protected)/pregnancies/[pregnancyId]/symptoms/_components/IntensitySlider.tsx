"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { Check } from "lucide-react";
import { INTENSITY_LEVELS } from "@/lib/symptom";

interface IntensitySliderProps {
    // 증상 이름. null이면 증상을 아직 고르지 않은 안내(placeholder) 상태입니다.
    label: string | null;
    level: number;
    disabled: boolean;
    onChange: (level: number) => void;
}

const MIN_LEVEL = 1;
const MAX_LEVEL = 5;
const WHEEL_STEP = 40; // 이 값 이상 휠을 굴리면 한 단계 이동 (마우스 휠 한 칸 ≈ 100)

const clampLevel = (value: number) => Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, value));

// 증상 하나의 강도(1~5) 조절 줄: 클릭 · 드래그 · 마우스 휠 · 키보드(방향키)로 조절한다.
export default function IntensitySlider({ label, level, disabled, onChange }: IntensitySliderProps) {
    const placeholder = label === null;
    const inactive = disabled || placeholder;
    const current = INTENSITY_LEVELS[level - 1];

    const boxRef = useRef<HTMLDivElement>(null);   // 휠 입력을 받는 줄 전체
    const areaRef = useRef<HTMLDivElement>(null);  // 첫 점 ~ 마지막 점 영역 (드래그 좌표 계산 기준)
    const dragging = useRef(false);
    const wheelAccum = useRef(0);

    // 줄 위에서 휠을 위로 굴리면 +1, 아래로 굴리면 -1 단계. 끝 값에서는 페이지 스크롤을 막지 않는다.
    // React의 onWheel은 passive라 preventDefault가 안 되므로 직접 이벤트를 등록한다.
    useEffect(() => {
        const box = boxRef.current;
        if (!box || inactive) return;

        const handleWheel = (event: WheelEvent) => {
            const direction = event.deltaY < 0 ? 1 : -1;
            const next = clampLevel(level + direction);
            if (next === level) {
                wheelAccum.current = 0;
                return;
            }
            event.preventDefault();
            wheelAccum.current += event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY;
            if (Math.abs(wheelAccum.current) < WHEEL_STEP) return;
            wheelAccum.current = 0;
            onChange(next);
        };

        box.addEventListener("wheel", handleWheel, { passive: false });
        return () => box.removeEventListener("wheel", handleWheel);
    }, [inactive, level, onChange]);

    // 포인터 위치를 가장 가까운 단계(1~5)로 바꿔 적용한다.
    const applyPointer = (clientX: number) => {
        const area = areaRef.current;
        if (!area) return;
        const rect = area.getBoundingClientRect();
        const next = clampLevel(Math.round(((clientX - rect.left) / rect.width) * (MAX_LEVEL - MIN_LEVEL)) + MIN_LEVEL);
        if (next !== level) onChange(next);
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (inactive) return;
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        applyPointer(event.clientX);
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (dragging.current) applyPointer(event.clientX);
    };

    const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
        dragging.current = false;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const keys: Record<string, number> = {
            ArrowRight: level + 1, ArrowUp: level + 1, ArrowLeft: level - 1, ArrowDown: level - 1,
            Home: MIN_LEVEL, End: MAX_LEVEL,
        };
        if (!(event.key in keys)) return;
        event.preventDefault();
        const next = clampLevel(keys[event.key]);
        if (next !== level) onChange(next);
    };

    return (
        <div ref={boxRef} className="relative h-[138px] rounded-[20px] border border-[#ECEEF3] bg-[#F8F9FB]">
            {placeholder ? (
                <span className="absolute left-7 top-1/2 inline-flex h-[42px] -translate-y-1/2 items-center whitespace-nowrap rounded-full bg-[#E6E9EC] px-3.5 text-[14px] font-bold text-[#7A8194]">
                    증상을 선택해주세요!
                </span>
            ) : (
                <span className="absolute left-7 top-1/2 inline-flex h-[42px] -translate-y-1/2 items-center gap-1.5 rounded-full bg-[#00C9A7] px-4 text-[15px] font-bold text-white">
                    <Check size={16} strokeWidth={3} aria-hidden="true" />
                    {label}
                </span>
            )}

            {/* 첫 점부터 마지막 점까지의 영역. 각 점은 25% 간격으로 놓는다 */}
            <div ref={areaRef} className={`absolute inset-y-0 left-[210px] right-[56px] ${placeholder ? "opacity-50" : ""}`}>
                <div className="pointer-events-none absolute inset-x-0 top-[69px] h-[7px] -translate-y-1/2 rounded-full bg-[#E6E9EC]">
                    <div className="h-full rounded-full bg-[#00C9A7]" style={{ width: `${((level - 1) / 4) * 100}%` }} />
                </div>

                {INTENSITY_LEVELS.map((item) => {
                    const selected = item.level === level;
                    const reached = item.level <= level;
                    return (
                        <div
                            key={item.level}
                            style={{ left: `${(item.level - 1) * 25}%` }}
                            className="pointer-events-none absolute inset-y-0 w-[110px] -translate-x-1/2">
                            {selected && (
                                <span className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1B2340] px-[15px] py-[5px] text-[13px] font-bold leading-[18px] text-white after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-[5px] after:border-transparent after:border-t-[#1B2340]">
                                    {current.level} · {current.label}
                                </span>
                            )}
                            <span
                                className={`absolute left-1/2 top-[69px] -translate-x-1/2 -translate-y-1/2 rounded-full ${
                                    selected
                                        ? "size-[27px] border-4 border-[#00C9A7] bg-white"
                                        : `size-3.5 ${reached ? "bg-[#00C9A7]" : "bg-[#D3D8DD]"}`
                                }`}
                            />
                            <span className={`absolute inset-x-0 top-[88px] text-center text-[14px] font-bold leading-5 ${selected ? "text-[#00A98C]" : "text-[#3B4256]"}`}>
                                {item.level}
                            </span>
                            <span className={`absolute inset-x-0 top-[108px] text-center text-[11px] leading-4 ${selected ? "font-bold text-[#00A98C]" : "text-[#6B7280]"}`}>
                                {item.short}
                            </span>
                        </div>
                    );
                })}

                {/* 조작 영역: 클릭·드래그로 강도를 정하고, 가장자리 점도 잡기 쉽도록 좌우로 조금 넓힌다 */}
                <div
                    role="slider"
                    tabIndex={inactive ? -1 : 0}
                    aria-label={label ? `${label} 강도` : "증상별 강도 (증상을 먼저 선택해 주세요)"}
                    aria-valuemin={MIN_LEVEL}
                    aria-valuemax={MAX_LEVEL}
                    aria-valuenow={level}
                    aria-valuetext={`${current.level} · ${current.label}`}
                    aria-disabled={inactive}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    onKeyDown={handleKeyDown}
                    className={`absolute inset-y-0 -inset-x-6 touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#00A98C] ${
                        inactive ? "cursor-not-allowed" : "cursor-pointer active:cursor-grabbing"
                    }`}
                />
            </div>
        </div>
    );
}
