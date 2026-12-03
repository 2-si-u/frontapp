interface StepHeadingProps {
    id: string;
    step: number;
    title: string;
    description?: string;
    // below: 제목 아래 줄(STEP 1), inline: 제목 오른쪽 같은 줄(STEP 2·3)
    descriptionPlacement?: "below" | "inline";
}

// 각 STEP 공통 제목 줄 (STEP 배지 + 제목 + 보조 설명)
export default function StepHeading({ id, step, title, description, descriptionPlacement = "inline" }: StepHeadingProps) {
    return (
        <div>
            <div className="flex items-center gap-3.5">
                <span className="inline-flex h-[25px] items-center rounded-full bg-[#E5F8F2] px-3 text-[11px] font-bold leading-none text-[#00A98C]">
                    STEP {step}
                </span>
                <h2 id={id} className="text-[20px] font-bold leading-[30px] text-[#1B2340]">{title}</h2>
                {description && descriptionPlacement === "inline" && (
                    <p className="ml-6 text-[12px] text-[#A4AAB8]">{description}</p>
                )}
            </div>
            {description && descriptionPlacement === "below" && (
                <p className="mt-[9px] text-[13px] leading-5 text-[#7A8194]">{description}</p>
            )}
        </div>
    );
}
