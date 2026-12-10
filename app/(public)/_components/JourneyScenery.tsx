// "우리의 40주 여정" 동산 양옆의 점토 장식입니다. (JourneyScene 에서만 사용)
// 왼쪽은 발자국이 출발하는 둥지 같은 집, 오른쪽은 튤립만 둡니다.
// 모두 장식이라 부모가 aria-hidden 과 pointer-events-none 을 지정합니다.
// 초록 점토 색(journey-clay)은 JourneyScene 의 배경 SVG 에 정의한 것을 함께 씁니다.

// 잎 덩어리: [중심 x, 중심 y, 반지름]. 뒤에 깔릴 덩어리부터 그립니다.
const SMALL_TREE = [[34, 62, 26], [78, 60, 25], [56, 36, 31], [58, 68, 27]] as const;

// 튤립: [왼쪽(%), 바닥에서의 높이(px), 너비(px), 꽃 색]
const TULIPS = [
    [0.8, 74, 26, "#ff9f8a"], [2.6, 60, 20, "#ffc4d0"], [12.6, 104, 22, "#ffb35c"],
    [88.2, 120, 22, "#ffc4d0"], [96.4, 112, 26, "#ff9f8a"], [98, 90, 20, "#ffb35c"],
] as const;

const SHADOW = "drop-shadow-[0_5px_5px_rgb(60_100_30/0.26)]";

export default function JourneyScenery() {
    return (
        <>
            {/* 이 장식에서 쓰는 점토 색 모음. 화면에는 보이지 않습니다. */}
            <svg className="absolute h-0 w-0">
                <defs>
                    <linearGradient id="scenery-wood" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="#c99a6b" />
                        <stop offset="1" stopColor="#8d603b" />
                    </linearGradient>
                    <linearGradient id="scenery-wall" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#fffaf0" />
                        <stop offset="1" stopColor="#f3ddbd" />
                    </linearGradient>
                    <linearGradient id="scenery-roof" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#ffa98e" />
                        <stop offset="1" stopColor="#e57661" />
                    </linearGradient>
                </defs>
            </svg>

            {/* 왼쪽: 작은 나무가 뒤에 선 둥지 집. 굴뚝 연기가 천천히 올라갑니다. */}
            <svg viewBox="0 0 250 220" className="absolute bottom-[112px] left-[1.5%] w-[232px] overflow-visible">
                <ellipse cx="124" cy="210" rx="118" ry="10" fill="#4f7f2c" opacity="0.24" />
                <g transform="translate(138 74)">
                    <path d="M50 138 Q54 108 52 80 H62 Q60 108 66 138 Z" fill="url(#scenery-wood)" />
                    <g fill="url(#journey-clay)">
                        {SMALL_TREE.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} className={SHADOW} />)}
                    </g>
                </g>
                {/* 연기 */}
                <g fill="#fff">
                    {[0, 1, 2].map((index) => (
                        <circle key={index} cx="120" cy="62" r={7 + index * 2} className="journey-smoke" style={{ animationDelay: `-${index * 2}s` }} />
                    ))}
                </g>
                <rect x="108" y="72" width="22" height="42" rx="7" fill="url(#scenery-roof)" />
                <rect x="32" y="112" width="120" height="98" rx="22" fill="url(#scenery-wall)" className={SHADOW} />
                <path d="M18 128 Q10 124 18 114 L80 62 Q92 52 104 62 L166 114 Q174 124 166 128 Q160 134 150 128 L92 84 L34 128 Q24 134 18 128 Z" fill="url(#scenery-roof)" className={SHADOW} />
                <path d="M34 124 L92 80 L150 124 Z" fill="url(#scenery-wall)" />
                <circle cx="92" cy="110" r="9" fill="#ffd873" stroke="#c99a6b" strokeWidth="4" />
                {/* 불 켜진 창문과 둥근 문 */}
                <rect x="46" y="142" width="34" height="32" rx="11" fill="#ffd873" stroke="#c99a6b" strokeWidth="5" />
                <path d="M63 142 V174 M46 158 H80" stroke="#c99a6b" strokeWidth="3" />
                <path d="M98 210 V164 Q98 142 118 142 Q138 142 138 164 V210 Z" fill="url(#scenery-wood)" />
                <circle cx="128" cy="180" r="3.5" fill="#ffe6a3" />
                <g fill="url(#journey-clay)">
                    <circle cx="30" cy="198" r="18" className={SHADOW} />
                    <circle cx="50" cy="204" r="12" className={SHADOW} />
                    <circle cx="156" cy="204" r="13" className={SHADOW} />
                </g>
            </svg>

            {TULIPS.map(([left, bottom, width, color]) => (
                <svg key={left} viewBox="0 0 24 40" className="absolute drop-shadow-[0_3px_3px_rgb(60_100_30/0.25)]" style={{ left: `${left}%`, bottom, width }}>
                    <path d="M12 18 V38 M12 34 Q4 32 3 24 Q11 25 12 34 M12 34 Q20 32 21 24 Q13 25 12 34" stroke="#6fa94a" strokeWidth="2.4" fill="#8cc45f" strokeLinecap="round" />
                    <path d="M3 5 Q7 7 8 9 Q10 3 12 2 Q14 3 16 9 Q17 7 21 5 Q23 21 12 21 Q1 21 3 5 Z" fill={color} />
                </svg>
            ))}
        </>
    );
}
