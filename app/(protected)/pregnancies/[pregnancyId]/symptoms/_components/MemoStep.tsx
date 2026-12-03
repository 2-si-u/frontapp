import { MEMO_MAX_LENGTH } from "@/lib/symptom";
import StepHeading from "./StepHeading";

interface MemoStepProps {
    value: string;
    disabled: boolean;
    onChange: (value: string) => void;
}

// STEP 4: 추가 메모 (최대 300자)
export default function MemoStep({ value, disabled, onChange }: MemoStepProps) {
    return (
        <section aria-labelledby="symptom-step-4">
            <StepHeading id="symptom-step-4" step={4} title="추가 메모" />
            <div className="relative mt-[19px] h-[97px] rounded-2xl border border-[#ECEEF3] bg-[#F8F9FB]">
                <textarea
                    value={value}
                    maxLength={MEMO_MAX_LENGTH}
                    disabled={disabled}
                    onChange={(event) => onChange(event.target.value)}
                    aria-labelledby="symptom-step-4"
                    placeholder="오늘 느낀 증상이나 특별한 상황을 자유롭게 남겨주세요."
                    className="block size-full resize-none rounded-2xl bg-transparent px-[26px] pb-9 pt-[21px] text-[14px] leading-5 text-[#3B4256] placeholder:text-[#A4AAB8] focus-visible:outline-2 focus-visible:outline-[#00A98C] disabled:cursor-not-allowed"
                />
                <span className="pointer-events-none absolute bottom-3 right-[26px] text-[12px] leading-none text-[#A4AAB8]">
                    {value.length} / {MEMO_MAX_LENGTH}
                </span>
            </div>
        </section>
    );
}
