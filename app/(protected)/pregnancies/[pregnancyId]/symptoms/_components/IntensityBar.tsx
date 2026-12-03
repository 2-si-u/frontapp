interface IntensityBarProps {
    filled: number; // 채워진 칸 수 (0~5)
    segmentClassName: string; // 칸 한 개의 크기 (예: "h-[6px] w-[23px]")
    gapClassName: string; // 칸 사이 간격 (예: "gap-[3px]")
    emptyClassName?: string; // 비어 있는 칸 색
}

// 강도 막대: 5칸 중 filled 칸을 채워 보여줍니다. 장식용이라 스크린리더에는 숨깁니다.
export default function IntensityBar({
    filled, segmentClassName, gapClassName, emptyClassName = "bg-[#E6E9EC]",
}: IntensityBarProps) {
    return (
        <div className={`flex ${gapClassName}`} aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
                <span
                    key={index}
                    className={`${segmentClassName} rounded-full ${index < filled ? "bg-[#00C9A7]" : emptyClassName}`}
                />
            ))}
        </div>
    );
}
