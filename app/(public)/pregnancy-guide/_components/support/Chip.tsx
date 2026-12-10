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
    const shape = variant === "category" ? "h-12 min-w-19 justify-center px-6 font-bold shadow-[0_2px_10px_rgba(27,35,48,0.07)]" : "h-10 min-w-24 justify-center border px-5 font-medium";
    return (
        <button type="button" aria-pressed={selected} onClick={onClick} className={`inline-flex items-center gap-2 rounded-full text-[15px] transition-colors ${shape} ${focusRing} ${selected ? "border-[#00CBA8] bg-[#00CBA8] font-bold text-white" : "border-[#E3E8E6] bg-white text-[#4E5968] hover:bg-[#E5F9F6]"}`}>
            {selected && showCheck && <Check aria-hidden="true" className="size-4" strokeWidth={3} />}
            {children}
        </button>
    );
}
