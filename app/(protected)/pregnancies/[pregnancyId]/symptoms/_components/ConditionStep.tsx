import { Check } from "lucide-react";
import { CONDITION_OPTIONS } from "@/lib/symptom";
import type { SymptomCondition } from "@/types/symptom/symptom.type";
import ConditionIcon from "./ConditionIcon";
import StepHeading from "./StepHeading";

interface ConditionStepProps {
    value: SymptomCondition | null;
    disabled: boolean;
    onChange: (value: SymptomCondition) => void;
}

// STEP 1: 오늘 컨디션 5단계 선택
export default function ConditionStep({ value, disabled, onChange }: ConditionStepProps) {
    return (
        <section aria-labelledby="symptom-step-1">
            <StepHeading
                id="symptom-step-1"
                step={1}
                title="오늘 컨디션은 어떠신가요?"
                description="오늘 가장 가까운 상태를 선택해 주세요."
                descriptionPlacement="below"
            />
            <div role="radiogroup" aria-labelledby="symptom-step-1" className="mt-[25px] grid grid-cols-5 gap-3.5">
                {CONDITION_OPTIONS.map((option) => {
                    const selected = option.value === value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={disabled}
                            onClick={() => onChange(option.value)}
                            className={`relative flex aspect-square flex-col items-center rounded-3xl border-2 pt-[32px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C] disabled:cursor-not-allowed ${
                                selected
                                    ? "border-[#00C9A7] bg-[#E5F8F2]"
                                    : "border-[#ECEEF3] bg-white shadow-[0_4px_12px_rgb(0_0_0/0.03)] hover:border-[#00C9A7]"
                            }`}>
                            {selected && (
                                <span className="absolute right-3 top-3 flex size-[19px] items-center justify-center rounded-full bg-[#00C9A7] text-white">
                                    <Check size={12} strokeWidth={3.5} aria-hidden="true" />
                                </span>
                            )}
                            <ConditionIcon condition={option.value} size={54} />
                            <span className={`mt-[15px] text-[15px] leading-[22px] ${selected ? "font-bold text-[#00A98C]" : "font-medium text-[#3B4256]"}`}>
                                {option.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
