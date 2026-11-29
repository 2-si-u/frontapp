"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import CalendarPopup from "@/components/common/CalendarPopup";
import ExistingPregnancyRedirect from "@/components/pregnancy/ExistingPregnancyRedirect";
import { createPregnancyApi } from "@/api/pregnancies/pregnancy.api";
import type { FetusGender } from "@/types/pregnancy/pregnancy.type";
import { Calendar, Camera, Info, Minus, Plus, X } from "lucide-react";

// ───────────── 타입 / 상수 ─────────────

type GenderIndex = -1 | 0 | 1 | 2;

interface BabyForm {
    id: number;
    name: string;
    gender: GenderIndex;
    photo?: string;
}

const GENDERS = ["남아", "여아", "아직 몰라요"] as const;
const ORDINALS = ["첫째", "둘째", "셋째", "넷째", "다섯째"] as const;
const MAX_BABIES = 5;
// GENDERS 순서(남아, 여아, 아직 몰라요)와 맞춘 서버 값. 선택하지 않으면 UNKNOWN으로 보냅니다.
const GENDER_VALUES: FetusGender[] = ["MALE", "FEMALE", "UNKNOWN"];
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
const getToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
};

// ───────────── 페이지 ─────────────

export default function PregnancyNewPage() {
    const [weeks, setWeeks] = useState("");
    const [days, setDays] = useState("");
    const [lmp, setLmp] = useState<Date | null>(null);
    const [calOpen, setCalOpen] = useState(false);
    const [babies, setBabies] = useState<BabyForm[]>([{ id: 1, name: "", gender: -1 }]);
    const [nextId, setNextId] = useState(2);
    const [history, setHistory] = useState<number[]>([0, 0, 0]);

    // ── 등록하기: 임신 정보와 태아 정보를 한 요청으로 서버에 저장
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const handleSubmit = async () => {
        if (submitting) return;

        if (!lmp) {
            setSubmitError("마지막 생리 시작일을 선택해 주세요.");
            return;
        }
        // 주수는 선택 입력입니다. 비워 두면 서버에는 null로 보내고 마지막 생리 시작일 기준으로 계산합니다.
        const weekCount = weeks ? Number(weeks) : null;
        if (weekCount !== null && (weekCount < 1 || weekCount > 42)) {
            setSubmitError("임신 주수는 1~42주 사이로 입력해 주세요.");
            return;
        }
        if (babies.some((b) => !b.name.trim())) {
            setSubmitError("모든 태아의 태명을 입력해 주세요.");
            return;
        }

        setSubmitting(true);
        setSubmitError("");
        try {
            const result = await createPregnancyApi({
                pregnancy_gestational_weeks: weekCount,
                // 마지막 생리 시작일이 임신 주수 기준일(pregnancy_gestational_reference)입니다.
                pregnancy_gestational_reference: lmp.toISOString(),
                pregnancy_due_date: null,
                pregnancy_miscarriage: history[0],
                pregnancy_previous_birth: history[1],
                pregnancy_premature_birth: history[2],
                fetuses: babies.map((b) => ({
                    fetus_name: b.name.trim(),
                    fetus_gender: b.gender === -1 ? "UNKNOWN" : GENDER_VALUES[b.gender],
                })),
            });
            const pregnancyId = result.data?.pregnancy.id;
            if (pregnancyId === undefined) throw new Error("등록 결과를 확인할 수 없습니다.");
            // 등록 화면이 히스토리에 남지 않도록 replace로 이동합니다.
            router.replace(`/pregnancies/${pregnancyId}`);
        } catch (e) {
            setSubmitError(e instanceof Error ? e.message : "임신 정보 등록에 실패했습니다.");
        } finally {
            setSubmitting(false);
        }
    };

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

    // ── 마지막 생리 시작일 선택 시 임신 주수 자동 계산
    const pickLmp = (d: Date) => {
        const diff = Math.floor((getToday().getTime() - d.getTime()) / 86400000);
        setLmp(d);
        setCalOpen(false);
        setWeeks(String(Math.floor(diff / 7)));
        setDays(String(diff % 7));
    };

    const toggleCal = () => setCalOpen((prev) => !prev);

    // ── 태아 목록
    const updateBaby = (id: number, patch: Partial<BabyForm>) => {
        setBabies((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    };

    const addBaby = () => {
        if (babies.length >= MAX_BABIES) return;
        setBabies((prev) => [...prev, { id: nextId, name: "", gender: -1 }]);
        setNextId((prev) => prev + 1);
    };

    const removeBaby = (id: number) => {
        setBabies((prev) => prev.filter((b) => b.id !== id));
    };

    const handlePhoto = (id: number, e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) updateBaby(id, { photo: URL.createObjectURL(file) });
        e.target.value = "";
    };

    const changeHistory = (index: number, delta: number) => {
        setHistory((prev) => prev.map((v, i) => (i === index ? Math.max(0, v + delta) : v)));
    };

    return (
        <main className="mx-auto w-full max-w-desktop-n pt-13.5 pb-20 font-pretendard text-ink">
            {/* 이미 임신 정보를 등록했다면 이 화면에 머물지 못하게 합니다(뒤로가기 포함). */}
            <ExistingPregnancyRedirect />
            <div className="flex gap-1.5 whitespace-nowrap text-[13px] text-mute-light">
                <span>마이페이지</span>
                <span>›</span>
                <span>임신 등록</span>
            </div>
            <h1 className="mt-2.5 text-[32px] font-bold tracking-[-0.6px]">우리 아이를 등록해 주세요</h1>
            <p className="mt-3.5 text-[15px] text-mute">아기와 함께하는 소중한 여정을 시작해 보세요.</p>

            <div className="mt-9.5 grid grid-cols-[870px_424px] items-start gap-6.5">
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
                                        onChange={(e) => setWeeks(e.target.value.replace(/\D/g, ""))}
                                        className={fieldInput}
                                    />
                                    <span className="text-[15px] text-mute">주</span>
                                </label>
                                <label className={`${fieldBox} border-line`}>
                                    <input
                                        inputMode="numeric"
                                        value={days}
                                        onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))}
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
                                            src={baby.photo ?? "/image/my/baby.png"}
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
                                            onClick={() => removeBaby(baby.id)}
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
                                        onChange={(e) => updateBaby(baby.id, { name: e.target.value })}
                                        placeholder="태명을 입력해 주세요"
                                        className={fieldInput}
                                    />
                                    {baby.name && (
                                        <button
                                            type="button"
                                            onClick={() => updateBaby(baby.id, { name: "" })}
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
                                                onClick={() => updateBaby(baby.id, { gender: on ? -1 : (k as GenderIndex) })}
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
                        onClick={addBaby}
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
                                        onClick={() => changeHistory(k, -1)}
                                        aria-label={`${label} 감소`}
                                        className="flex size-8.5 items-center justify-center rounded-full bg-placeholder text-mute-light">
                                        <Minus size={16} />
                                    </button>
                                    <span className="w-11.5 text-center text-base font-bold">{history[k]}회</span>
                                    <button
                                        type="button"
                                        onClick={() => changeHistory(k, 1)}
                                        aria-label={`${label} 증가`}
                                        className="flex size-8.5 items-center justify-center rounded-full bg-brand-subtle text-primary">
                                        <Plus size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 등록 요약 */}
                <aside className="rounded-[28px] border border-line bg-surface px-9.75 pt-10 pb-6.5 shadow-[0_4px_24px_rgb(20_30_50/0.04)]">
                    <h2 className="text-[23px] font-bold">등록 요약</h2>
                    <p className="mt-3 text-[13px] text-mute">등록 전 입력한 내용을 확인해 주세요.</p>
                    <div className="mt-5.5 rounded-3xl bg-quote-bg px-6 pt-6 pb-7">
                        <div className="text-xs text-mute">현재 임신</div>
                        <div className="mt-1.5 text-2xl font-extrabold">{`${weeks || 0}주 ${days || 0}일`}</div>
                        <div className="mt-6 text-xs text-mute">태아</div>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                            {babies.map((baby, i) => (
                                <span
                                    key={baby.id}
                                    className={`flex h-8 items-center rounded-2xl bg-surface px-3.5 text-[13px] ${
                                        baby.name ? "font-bold text-brand-text" : "text-mute-light"
                                    }`}>
                                    {baby.name || `${ORDINALS[i] ?? ""} · 태명 미입력`}
                                </span>
                            ))}
                        </div>
                        <div className="mt-6.5 text-xs text-mute">이전 이력</div>
                        <div className="mt-2.5 text-base font-bold">
                            {`임신 ${history[0] + history[1] + 1}회 · 출산 ${history[1]}회`}
                        </div>
                    </div>
                    {submitError && (
                        <p role="alert" className="mt-6 text-center text-[13px] text-destructive">
                            {submitError}
                        </p>
                    )}
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="mt-6 h-15 w-full rounded-full bg-primary text-[17px] font-bold text-primary-foreground shadow-[0_10px_22px_rgb(0_203_168/0.25)] hover:bg-brand-hover disabled:opacity-60">
                        {submitting ? "등록 중..." : "등록하기"}
                    </button>
                    <p className="mt-6.5 text-center text-xs text-mute-light">
                        등록 후 마이페이지에서 언제든 수정할 수 있어요.
                    </p>
                </aside>
            </div>
        </main>
    );
}
