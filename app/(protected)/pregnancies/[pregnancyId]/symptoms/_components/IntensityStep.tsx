import { DEFAULT_INTENSITY, getSymptomLabel } from "@/lib/symptom";
import type { SymptomType } from "@/types/symptom/symptom.type";
import IntensitySlider from "./IntensitySlider";
import StepHeading from "./StepHeading";

interface IntensityStepProps {
    symptoms: SymptomType[];
    intensities: Partial<Record<SymptomType, number>>;
    disabled: boolean;
    onChange: (symptom: SymptomType, level: number) => void;
}

// STEP 3: 선택한 증상별 강도(1~5) 조절. 증상을 고르기 전에도 같은 자리에 기본값(3)의 안내 줄을 보여준다.
export default function IntensityStep({ symptoms, intensities, disabled, onChange }: IntensityStepProps) {
    return (
        <section aria-labelledby="symptom-step-3">
            <StepHeading id="symptom-step-3" step={3} title="증상별 강도는 어느 정도인가요?" description="선택한 증상마다 불편한 정도를 조절해 주세요" />
            <div className="mt-[21px] flex flex-col gap-3.5">
                {symptoms.length === 0 ? (
                    <IntensitySlider label={null} level={DEFAULT_INTENSITY} disabled onChange={() => {}} />
                ) : (
                    symptoms.map((symptom) => (
                        <IntensitySlider
                            key={symptom}
                            label={getSymptomLabel(symptom)}
                            level={intensities[symptom] ?? DEFAULT_INTENSITY}
                            disabled={disabled}
                            onChange={(level) => onChange(symptom, level)}
                        />
                    ))
                )}
            </div>
        </section>
    );
}
