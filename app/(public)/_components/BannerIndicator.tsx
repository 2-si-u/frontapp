interface BannerIndicatorProps {
    count: number; // 전체 장 수
    index: number; // 지금 보이는 장 (0부터)
    onSelect: (index: number) => void;
    orientation?: "horizontal" | "vertical"; // 점을 늘어놓는 방향
    labels?: string[]; // 장마다의 이름 (접근성용)
}

// 페이지 표시. 지금 장은 긴 막대, 나머지는 점이며 누르면 그 장으로 이동합니다.
export default function BannerIndicator({ count, index, onSelect, orientation = "horizontal", labels }: BannerIndicatorProps) {
    const isVertical = orientation === "vertical";

    return (
        <div className={`flex w-fit items-center ${isVertical ? "flex-col" : ""}`}>
            {Array.from({ length: count }, (_, slide) => {
                const isActive = slide === index;
                const size = isActive ? (isVertical ? "h-[37px] w-[9px]" : "h-[9px] w-[37px]") : "size-[9px]";
                return (
                    <button
                        key={slide}
                        type="button"
                        aria-label={`${labels?.[slide] ?? `${slide + 1}번째 화면`} 보기`}
                        aria-current={isActive}
                        onClick={() => onSelect(slide)}
                        className={`flex items-center justify-center rounded-pill focus-visible:outline-2 focus-visible:outline-primary ${isVertical ? "w-6 py-0.5" : "h-6 px-0.5"}`}>
                        <span className={`block rounded-pill transition-all motion-reduce:transition-none ${size} ${isActive ? "bg-track" : "bg-mute-light"}`} />
                    </button>
                );
            })}
        </div>
    );
}
