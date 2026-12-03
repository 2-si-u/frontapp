import { Check } from "lucide-react";
import { SYMPTOM_OPTIONS } from "@/lib/symptom";
import type { SymptomType } from "@/types/symptom/symptom.type";
import StepHeading from "./StepHeading";

interface SymptomStepProps {
    selected: SymptomType[];
    disabled: boolean;
    onToggle: (value: SymptomType) => void;
}

// STEP 2: 증상 복수 선택
export default function SymptomStep({ selected, disabled, onToggle }: SymptomStepProps) {
    return (
        <section aria-labelledby="symptom-step-2">
            <StepHeading id="symptom-step-2" step={2} title="어떤 증상이 있었나요?" description="복수 선택할 수 있어요" />
            <div className="mt-[21px] flex flex-wrap gap-x-3 gap-y-3.5">
                {SYMPTOM_OPTIONS.map((option) => {
                    const isSelected = selected.includes(option.value);
                    return (
                        <button
                            key={option.value}
                            type="button"
                            aria-pressed={isSelected}
                            disabled={disabled}
                            onClick={() => onToggle(option.value)}
                            className={`inline-flex h-12 items-center gap-1.5 rounded-full border px-[26px] text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A98C] disabled:cursor-not-allowed ${
                                isSelected
                                    ? "border-[#00C9A7] bg-[#00C9A7] font-semibold text-white"
                                    : "border-[#E2E5EC] bg-white font-medium text-[#3B4256] hover:border-[#00C9A7]"
                            }`}>
                            {isSelected && <Check size={16} strokeWidth={3} aria-hidden="true" />}
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
