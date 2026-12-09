import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { focusRing } from "./guide-meta";

interface ChipProps {
    selected: boolean;
    onClick: () => void;
    children: ReactNode;
    showCheck?: boolean;
    variant?: "category" | "filter";
}

// 카테고리(48px)·생애주기·관심분야(44px)에서 함께 쓰는 알약 칩
export default function Chip({ selected, onClick, children, showCheck = false, variant = "filter" }: ChipProps) {
    const shape = variant === "category" ? "h-12 px-5 shadow-[0_2px_10px_rgba(27,35,48,0.05)]" : "h-11 min-w-27 justify-center border-[1.5px] px-5";
    return (
        <button type="button" aria-pressed={selected} onClick={onClick} className={`inline-flex items-center gap-2 rounded-full text-[15px] transition-colors ${shape} ${focusRing} ${selected ? "border-[#00CBA8] bg-[#00CBA8] font-bold text-white" : "border-[#E3E8E6] bg-white font-medium text-[#4E5968] hover:bg-[#E5F9F6]"}`}>
            {selected && showCheck && <Check aria-hidden="true" className="size-4" strokeWidth={3} />}
            {children}
        </button>
    );
}
