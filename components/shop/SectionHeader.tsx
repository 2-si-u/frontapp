import { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
    eyebrow?: string;
    title: string;
    desc?: string;
    align?: "left" | "center";
    action?: { label: string; onClick?: () => void };
    children?: ReactNode;
    large?: boolean;
}

export default function SectionHeader({ eyebrow, title, desc, align = "left", action, large }: SectionHeaderProps) {
    return (
        <div className={`${large ? (desc ? "mb-10" : "mb-16") : "mb-8"} flex items-end justify-between gap-4 ${align === "center" ? "flex-col items-center text-center" : ""}`}>
            <div className={align === "center" ? "flex flex-col items-center" : ""}>
                {eyebrow && (
                    <span className={`${large ? "mb-5 px-12 py-2" : "mb-3 px-3 py-1"} inline-block rounded-full bg-bs-mint-soft text-[20px] font-bold tracking-widest text-bs-mint`}>
                        {eyebrow}
                    </span>
                )}
                <h2 className={`${large ? "text-[32px]" : "text-2xl"} font-bold text-bs-ink`}>{title}</h2>
                {desc && <p className={`${large ? "mt-5" : "mt-2"} text-[20px] text-bs-sub`}>{desc}</p>}
            </div>
            {action && (
                <button
                    type="button"
                    onClick={action.onClick}
                    className="flex items-center gap-1 rounded-full bg-bs-mint-soft px-5 py-2 text-[20px] font-semibold text-bs-mint transition hover:bg-bs-mint hover:text-white"
                >
                    {action.label}
                    <ArrowRight className="size-4" />
                </button>
            )}
        </div>
    );
}
