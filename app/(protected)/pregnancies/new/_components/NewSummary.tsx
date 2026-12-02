import Link from "next/link";
import { getLmpGestation, ORDINALS, type BabyForm } from "./NewInput";

interface NewSummaryProps {
    weeks: string;
    days: string;
    // 주수를 입력하지 않았다면 마지막 생리 시작일로 현재 임신 주수를 계산해 보여줍니다.
    lmp: Date | null;
    babies: BabyForm[];
    history: number[];
    submitting: boolean;
    submitError: string;
    onSubmit: () => void;
    // 수정 화면에서 문구만 바꿔 재사용합니다. 기본값은 등록 화면 문구입니다.
    title?: string;
    description?: string;
    submitLabel?: string;
    submittingLabel?: string;
    footnote?: string;
    // 취소 버튼은 cancelHref가 있을 때만 보입니다(수정 화면에서 사용).
    cancelHref?: string;
    cancelLabel?: string;
}

// 등록 요약 (입력한 내용을 확인하고 등록하는 오른쪽 영역)
export default function NewSummary({
    weeks,
    days,
    lmp,
    babies,
    history,
    submitting,
    submitError,
    onSubmit,
    title = "등록 요약",
    description = "등록 전 입력한 내용을 확인해 주세요.",
    submitLabel = "등록하기",
    submittingLabel = "등록 중...",
    footnote = "등록 후 마이페이지에서 언제든 수정할 수 있어요.",
    cancelHref,
    cancelLabel = "수정 취소",
}: NewSummaryProps) {
    return (
        <aside className="rounded-[28px] border border-line bg-surface px-9.75 pt-10 pb-6.5 shadow-[0_4px_24px_rgb(20_30_50/0.04)]">
            <h2 className="text-[23px] font-bold">{title}</h2>
            <p className="mt-3 text-[13px] text-mute">{description}</p>
            <div className="mt-5.5 rounded-3xl bg-quote-bg px-6 pt-6 pb-7">
                <div className="text-xs text-mute">현재 임신</div>
                <div className="mt-1.5 text-2xl font-extrabold">{weeks === "" && lmp ? `${getLmpGestation(lmp).weeks}주 ${getLmpGestation(lmp).days}일` : `${weeks || 0}주 ${days || 0}일`}</div>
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
                    {`임신 ${history[0] + history[1]}회 · 출산 ${history[1]}회`}
                </div>
            </div>
            {submitError && (
                <p role="alert" className="mt-6 text-center text-[13px] text-destructive">
                    {submitError}
                </p>
            )}
            <button
                type="button"
                onClick={onSubmit}
                disabled={submitting}
                className="mt-6 h-15 w-full rounded-full bg-primary text-[17px] font-bold text-primary-foreground shadow-[0_10px_22px_rgb(0_203_168/0.25)] hover:bg-brand-hover disabled:opacity-60">
                {submitting ? submittingLabel : submitLabel}
            </button>
            {cancelHref && (
                <Link
                    href={cancelHref}
                    className="mt-3 flex h-15 w-full items-center justify-center rounded-full border border-line bg-surface text-[17px] font-semibold text-mute hover:bg-surface-alt">
                    {cancelLabel}
                </Link>
            )}
            <p className="mt-6.5 text-center text-xs text-mute-light">{footnote}</p>
        </aside>
    );
}
