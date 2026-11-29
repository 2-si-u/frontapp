"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import CalendarPopup from "@/components/common/CalendarPopup";
import { Calendar, Camera, Info, Minus, Plus, X } from "lucide-react";
import type { FetusGender } from "@/types/pregnancy/pregnancy.type";

// NewContainer, NewSummary도 함께 쓰는 타입과 상수입니다.
export type GenderIndex = -1 | 0 | 1 | 2;

export interface BabyForm {
    id: number;
    name: string;
    gender: GenderIndex;
    photo?: string;
}

export const GENDERS = ["남아", "여아", "아직 몰라요"] as const;
export const ORDINALS = ["첫째", "둘째", "셋째", "넷째", "다섯째"] as const;
export const MAX_BABIES = 5;
// GENDERS 순서(남아, 여아, 아직 몰라요)와 맞춘 서버 값. 선택하지 않으면 UNKNOWN으로 보냅니다.
export const GENDER_VALUES: FetusGender[] = ["MALE", "FEMALE", "UNKNOWN"];

const HISTORY_META = [
    { label: "유산 경험 횟수", sub: "자연·인공 유산 포함" },
    { label: "이전 출산 횟수", sub: "출산 경험 횟수" },
    { label: "조산 경험 횟수", sub: "임신 37주 미만 출산" },
] as const;

const stepBadge = "rounded-xl bg-brand-subtle px-2.25 py-1 text-xs font-bold text-brand-text";
const fieldBox =
    "flex h-13 items-center rounded-xl border bg-surface px-4 box-border focus-within:border-primary";
const fieldInput =
    "min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-0 placeholder:text-mute-light";

const pad2 = (n: number) => String(n).padStart(2, "0");
const formatDate = (d: Date) => `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;

interface NewInputProps {
    weeks: string;
    days: string;
    lmp: Date | null;
    babies: BabyForm[];
    history: number[];
    onWeeksChange: (value: string) => void;
    onDaysChange: (value: string) => void;
    onPickLmp: (date: Date) => void;
    onUpdateBaby: (id: number, patch: Partial<BabyForm>) => void;
    onAddBaby: () => void;
    onRemoveBaby: (id: number) => void;
    onChangeHistory: (index: number, delta: number) => void;
}

// 정보 입력란 (STEP 1 임신 정보 / STEP 2 태아 정보 / STEP 3 이전 임신·출산 이력)
export default function NewInput({
    weeks,
    days,
    lmp,
    babies,
    history,
    onWeeksChange,
    onDaysChange,
    onPickLmp,
    onUpdateBaby,
    onAddBaby,
    onRemoveBaby,
    onChangeHistory,
}: NewInputProps) {
    const [calOpen, setCalOpen] = useState(false);

    // ── 달력 바깥을 클릭하거나 바깥 요소로 포커스가 이동하면 달력을 닫습니다.
    const calWrapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!calOpen) return;
        const closeIfOutside = (e: Event) => {
            if (!calWrapRef.current?.contains(e.target as Node)) setCalOpen(false);
        };
        document.addEventListener("pointerdown", closeIfOutside);
        document.addEventListener("focusin", closeIfOutside);
        return () => {
            document.removeEventListener("pointerdown", closeIfOutside);
            document.removeEventListener("focusin", closeIfOutside);
        };
    }, [calOpen]);

    const pickLmp = (d: Date) => {
        onPickLmp(d);
        setCalOpen(false);
    };

    const toggleCal = () => setCalOpen((prev) => !prev);

    const handlePhoto = (id: number, e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) onUpdateBaby(id, { photo: URL.createObjectURL(file) });
        e.target.value = "";
    };

    return (
        <section className="rounded-[28px] border border-line bg-surface px-10.75 pt-11 pb-10.75 shadow-[0_4px_24px_rgb(20_30_50/0.04)]">
            {/* STEP 1. 임신 정보 */}
            <div className="flex items-center gap-3">
                <span className={stepBadge}>STEP 1</span>
                <h2 className="text-[21px] font-bold">임신 정보</h2>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                    <div className="mb-2.5 text-sm font-semibold">
                        마지막 생리 시작일 <span className="ml-2.5 text-primary">*</span>
                    </div>
                    <div ref={calWrapRef} className="relative">
                        <div
                            onClick={toggleCal}
                            className={`${fieldBox} cursor-pointer ${calOpen ? "border-primary" : "border-line"}`}>
                            <input
                                readOnly
                                value={lmp ? formatDate(lmp) : ""}
                                placeholder="YYYY.MM.DD"
                                className={`${fieldInput} cursor-pointer`}
                            />
                            <span className="-mr-1.5 flex size-7 items-center justify-center rounded-lg hover:bg-surface-alt">
                                <Calendar
                                    size={16}
                                    aria-hidden="true"
                                    className={calOpen || lmp ? "text-primary" : "text-mute-light"}
                                />
                            </span>
                        </div>

                        {calOpen && (
                            <div className="absolute top-15 left-0 z-10">
                                <CalendarPopup selected={lmp} onSelect={pickLmp} />
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <div className="mb-2.5 text-sm font-semibold">
                        현재 임신 주수
                        <span className="ml-3.5 text-xs font-normal text-mute-light">(선택)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                        <label className={`${fieldBox} border-line`}>
                            <input
                                inputMode="numeric"
                                value={weeks}
                                onChange={(e) => onWeeksChange(e.target.value.replace(/\D/g, ""))}
                                className={fieldInput}
                            />
                            <span className="text-[15px] text-mute">주</span>
                        </label>
                        <label className={`${fieldBox} border-line`}>
                            <input
                                inputMode="numeric"
                                value={days}
                                onChange={(e) => onDaysChange(e.target.value.replace(/\D/g, ""))}
                                className={fieldInput}
                            />
                            <span className="text-[15px] text-mute">일</span>
                        </label>
                    </div>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-mute-light">
                        <Info size={12} aria-hidden="true" />
                        마지막 진료 때 안내받은 주수를 입력해 주세요.
                    </div>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-mute-light">
                        <Info size={12} aria-hidden="true" />
                        입력값이 없을 시 마지막 생리 시작일 기준으로 자동 계산됩니다.
                    </div>
                </div>
            </div>

            <div className="my-10 h-px bg-line" />

            {/* STEP 2. 태아 정보 */}
            <div className="flex items-center gap-3">
                <span className={stepBadge}>STEP 2</span>
                <h2 className="text-[21px] font-bold">태아 정보</h2>
                <span className="ml-2 rounded-[10px] bg-brand-subtle px-2 py-0.75 text-xs font-bold text-brand-text">
                    {babies.length}명
                </span>
                <span className="text-[13px] text-mute-light">쌍둥이 이상이라면 태아를 추가해 주세요.</span>
            </div>
            <div className="mt-6.5 grid grid-cols-2 gap-4">
                {babies.map((baby, i) => (
                    <div key={baby.id} className="rounded-[20px] border border-line bg-surface-alt p-5">
                        <div className="flex items-center gap-4">
                            <label title="초음파 사진 등록" className="relative size-16 shrink-0 cursor-pointer">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handlePhoto(baby.id, e)}
                                    className="hidden"
                                />
                                <Image
                                    src={baby.photo ?? "/assets/images/image/my/baby-image.png"}
                                    alt=""
                                    width={64}
                                    height={64}
                                    unoptimized={!!baby.photo}
                                    className="size-16 rounded-full object-cover"
                                />
                                <span className="absolute -right-1.25 -bottom-1.25 flex size-6.5 items-center justify-center rounded-full border-[2.5px] border-surface bg-primary text-primary-foreground shadow-[0_2px_6px_rgb(0_0_0/0.12)]">
                                    <Camera size={12} aria-hidden="true" />
                                </span>
                            </label>
                            <div className="flex-1">
                                <div className="text-base font-bold">{`${ORDINALS[i] ?? `${i + 1}번째`} 태아`}</div>
                                <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[12.5px] text-mute hover:text-brand-text hover:underline">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handlePhoto(baby.id, e)}
                                        className="hidden"
                                    />
                                    {baby.photo ? "사진 변경" : "초음파 사진 등록"}
                                </label>
                            </div>
                            {i > 0 && (
                                <button
                                    type="button"
                                    onClick={() => onRemoveBaby(baby.id)}
                                    aria-label="태아 삭제"
                                    className="flex size-9.5 items-center justify-center rounded-full border border-line bg-surface text-mute">
                                    <X size={15} />
                                </button>
                            )}
                        </div>

                        <div className="mt-5.5 mb-2.5 text-sm font-semibold">
                            태명 <span className="ml-1.5 text-primary">*</span>
                        </div>
                        <label className={`${fieldBox} ${baby.name ? "border-line" : "border-primary"}`}>
                            <input
                                value={baby.name}
                                onChange={(e) => onUpdateBaby(baby.id, { name: e.target.value })}
                                placeholder="태명을 입력해 주세요"
                                className={fieldInput}
                            />
                            {baby.name && (
                                <button
                                    type="button"
                                    onClick={() => onUpdateBaby(baby.id, { name: "" })}
                                    aria-label="태명 지우기"
                                    className="flex size-4 items-center justify-center rounded-full border-[1.5px] border-mute-light text-mute-light">
                                    <X size={9} />
                                </button>
                            )}
                        </label>

                        <div className="mt-6 mb-2.5 text-sm font-semibold">
                            성별 <span className="ml-1 text-xs font-normal text-mute-light">(선택)</span>
                        </div>
                        <div className="box-border grid h-12.5 grid-cols-3 rounded-[26px] bg-placeholder p-1">
                            {GENDERS.map((label, k) => {
                                const on = baby.gender === k;
                                return (
                                    <button
                                        key={label}
                                        type="button"
                                        onClick={() => onUpdateBaby(baby.id, { gender: on ? -1 : (k as GenderIndex) })}
                                        className={`rounded-[21px] text-sm ${
                                            on
                                                ? "bg-primary font-bold text-primary-foreground shadow-[0_4px_10px_rgb(0_203_168/0.25)]"
                                                : "text-mute-light"
                                        }`}>
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
            <button
                type="button"
                onClick={onAddBaby}
                disabled={babies.length >= MAX_BABIES}
                className="mt-4 flex h-14.5 w-full items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-primary/50 bg-surface text-[15px] font-semibold text-brand-text disabled:opacity-50">
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Plus size={14} aria-hidden="true" />
                </span>
                태아 추가
            </button>

            <div className="my-10 h-px bg-line" />

            {/* STEP 3. 이전 임신·출산 이력 */}
            <div className="flex items-center gap-3">
                <span className={stepBadge}>STEP 3</span>
                <h2 className="text-[21px] font-bold">이전 임신·출산 이력</h2>
                <span className="ml-6.5 text-[13px] text-mute-light">이번 임신은 제외하고 입력해 주세요.</span>
            </div>
            <div className="mt-6.5 grid grid-cols-2 gap-4">
                {HISTORY_META.map(({ label, sub }, k) => (
                    <div
                        key={label}
                        className="box-border flex h-22 items-center rounded-[18px] border border-line pr-5 pl-5.5">
                        <div className="flex-1">
                            <div className="text-[15px] font-bold">{label}</div>
                            <div className="mt-1.75 text-[12.5px] text-mute">{sub}</div>
                        </div>
                        <div className="flex h-12 items-center gap-1.5 rounded-full border border-line px-1.5">
                            <button
                                type="button"
                                onClick={() => onChangeHistory(k, -1)}
                                aria-label={`${label} 감소`}
                                className="flex size-8.5 items-center justify-center rounded-full bg-placeholder text-mute-light">
                                <Minus size={16} />
                            </button>
                            <span className="w-11.5 text-center text-base font-bold">{history[k]}회</span>
                            <button
                                type="button"
                                onClick={() => onChangeHistory(k, 1)}
                                aria-label={`${label} 증가`}
                                className="flex size-8.5 items-center justify-center rounded-full bg-brand-subtle text-primary">
                                <Plus size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
