import { Clock, Flame } from "lucide-react";
import type { FeedSort } from "@/types/community/communityFeed.type";
import { FOCUS_RING } from "@/constants/community/feed";

interface SortTabsProps {
    value: FeedSort;
    onChange: (value: FeedSort) => void;
}

const tabs: { key: FeedSort; label: string; Icon: typeof Clock }[] = [
    { key: "latest", label: "최신글", Icon: Clock },
    { key: "popular", label: "인기글", Icon: Flame },
];

export default function SortTabs({ value, onChange }: SortTabsProps) {
    return (
        <div role="tablist" aria-label="게시글 정렬" className="flex gap-5.5">
            {tabs.map(({ key, label, Icon }) => (
                <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={value === key}
                    onClick={() => onChange(key)}
                    className={`inline-flex h-13 items-center gap-1.5 rounded-full px-5.5 text-[20px] whitespace-nowrap transition-colors ${FOCUS_RING} ${value === key ? "bg-primary font-semibold text-primary-foreground" : "bg-white font-medium text-mute shadow-[0_6px_18px_rgb(0_0_0/0.06)] hover:text-primary"}`}
                >
                    <Icon size={23} aria-hidden="true" />
                    {label}
                </button>
            ))}
        </div>
    );
}
