"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { FetusVO } from "@/types/pregnancy/pregnancy.type";
import { ORDINALS } from "../../new/_components/NewInput";

const AVATAR_SRC = "/assets/images/image/my/baby-image.png";

interface EndPregnancyProps {
    // 이미 등록된 태아만 종료 대상으로 고를 수 있습니다.
    fetuses: FetusVO[];
    // 이미 종료 신청(검토중)이 접수된 태아 id. 다시 선택할 수 없습니다.
    requestedIds: number[];
    submitting: boolean;
    message: string;
    error: string;
    onRequestEnd: (fetusIds: number[]) => void;
    // 신청한 태아의 종료 신청을 취소(삭제)합니다.
    onCancelEnd: (fetusIds: number[]) => void;
}

// 임신 종료 신청 (선택). 종료된 태아를 여러 명 고른 뒤 "종료 신청"을 누릅니다.
export default function EndPregnancy({ fetuses, requestedIds, submitting, message, error, onRequestEnd, onCancelEnd }: EndPregnancyProps) {
    const [open, setOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    // ── 드롭다운 바깥을 클릭하거나 바깥 요소로 포커스가 이동하면 닫습니다.
    const wrapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const closeIfOutside = (e: Event) => {
            if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener("pointerdown", closeIfOutside);
        document.addEventListener("focusin", closeIfOutside);
        return () => {
            document.removeEventListener("pointerdown", closeIfOutside);
            document.removeEventListener("focusin", closeIfOutside);
        };
    }, [open]);

    const toggleFetus = (id: number) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
    };

    // 선택한 태아 중 아직 신청 전인 태아는 신청 대상, 이미 신청(검토중)한 태아는 취소 대상입니다.
    const applyIds = selectedIds.filter((id) => !requestedIds.includes(id));
    const cancelIds = selectedIds.filter((id) => requestedIds.includes(id));
    const selected = fetuses.filter((f) => selectedIds.includes(f.id));

    return (
        <>
            <div className="mb-4 text-[20px] font-semibold">
                임신 종료 신청 <span className="ml-1 text-[20px] font-normal text-mute-light">(선택)</span>
            </div>

            <div className="flex items-start gap-2">
                <div ref={wrapRef} className="relative w-[420px]">
                    <button
                        type="button"
                        onClick={() => setOpen((prev) => !prev)}
                        aria-haspopup="listbox"
                        aria-expanded={open}
                        className={`box-border flex h-13 w-full items-center gap-2.5 rounded-xl border bg-surface px-4 text-left text-[20px] ${
                            open ? "border-primary" : "border-line"
                        }`}>
                        {selected.length === 0 ? (
                            <span className="flex-1 truncate text-[20px] text-mute-light">종료된 태아를 선택해 주세요</span>
                        ) : (
                            <>
                                <span className="flex shrink-0">
                                    {selected.slice(0, 3).map((f, k) => (
                                        <Image
                                            key={f.id}
                                            src={AVATAR_SRC}
                                            alt=""
                                            width={26}
                                            height={26}
                                            className={`size-6.5 rounded-full border-2 border-surface object-cover ${k > 0 ? "-ml-2" : ""}`}
                                        />
                                    ))}
                                </span>
                                <span className="flex-1 truncate text-[20px] font-semibold">
                                    {selected.map((f) => f.fetus_name).join(" & ")}
                                </span>
                            </>
                        )}
                        {open ? (
                            <ChevronUp size={16} aria-hidden="true" className="shrink-0 text-ink" />
                        ) : (
                            <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-ink" />
                        )}
                    </button>

                    {open && (
                        <div className="absolute top-14.5 left-0 z-10 box-border w-full rounded-2xl border border-line bg-surface p-2 shadow-[0_12px_32px_rgb(20_30_50/0.12)]">
                            <div className="px-2 pt-1.5 pb-2 text-[20px] text-mute-light">
                                {`태아 ${fetuses.length}명 · 여러 명 선택할 수 있어요`}
                            </div>
                            <ul role="listbox" aria-multiselectable="true" className="m-0 max-h-60 list-none overflow-y-auto p-0">
                                {fetuses.map((f, i) => {
                                    const requested = requestedIds.includes(f.id);
                                    const on = selectedIds.includes(f.id);
                                    return (
                                        <li key={f.id} role="option" aria-selected={on}>
                                            <button
                                                type="button"
                                                onClick={() => toggleFetus(f.id)}
                                                className={`flex h-18 w-full items-center gap-2.5 rounded-xl px-2.5 text-left ${
                                                    on ? "bg-brand-subtle" : "hover:bg-surface-alt"
                                                }`}>
                                                <Image
                                                    src={AVATAR_SRC}
                                                    alt=""
                                                    width={36}
                                                    height={36}
                                                    className="size-9 shrink-0 rounded-full object-cover"
                                                />
                                                <span className="flex-1">
                                                    <span className="block text-[20px] font-bold">{f.fetus_name}</span>
                                                    <span className="block text-[20px] text-mute-light">
                                                        {`${ORDINALS[i] ?? `${i + 1}번째`} 태아${requested ? " · 검토중" : ""}`}
                                                    </span>
                                                </span>
                                                <span
                                                    className={`flex size-5.5 shrink-0 items-center justify-center rounded-full border ${
                                                        on
                                                            ? "border-primary bg-primary text-primary-foreground"
                                                            : "border-line text-line"
                                                    }`}>
                                                    <Check size={13} aria-hidden="true" />
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => {
                        onRequestEnd(applyIds);
                        setSelectedIds([]);
                    }}
                    disabled={submitting || applyIds.length === 0}
                    className="box-border h-13 w-28 shrink-0 rounded-xl border border-destructive bg-surface text-[20px] font-semibold text-destructive disabled:opacity-30">
                    {submitting ? "처리 중..." : "종료 신청"}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        onCancelEnd(cancelIds);
                        setSelectedIds([]);
                    }}
                    disabled={submitting || cancelIds.length === 0}
                    className="box-border h-13 w-28 shrink-0 rounded-xl border border-line bg-surface text-[20px] font-semibold text-mute enabled:border-ink enabled:text-ink disabled:opacity-50">
                    신청 삭제
                </button>
            </div>

            <p className="mt-4 text-[20px] text-mute-light">출산·유산 등으로 임신이 종료되었나요?</p>
            {message && (
                <p role="status" className="mt-3 text-[20px] text-brand-text">
                    {message}
                </p>
            )}
            {error && (
                <p role="alert" className="mt-3 text-[20px] text-destructive">
                    {error}
                </p>
            )}
        </>
    );
}
