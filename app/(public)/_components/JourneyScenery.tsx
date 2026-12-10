// "우리의 40주 여정" 동산 양옆의 장식입니다. (JourneyScene 에서만 사용)
// 왼쪽은 발자국이 출발하는 3D 점토 집, 오른쪽은 튤립입니다.
// 모두 장식이라 부모가 aria-hidden 과 pointer-events-none 을 지정합니다.
import Image from "next/image";

// 튤립: [왼쪽(%), 바닥에서의 높이(px), 너비(px), 꽃 색]
const TULIPS = [
    [88.2, 120, 22, "#ffc4d0"], [96.4, 112, 26, "#ff9f8a"], [98, 90, 20, "#ffb35c"],
] as const;

export default function JourneyScenery() {
    return (
        <>
            {/* 왼쪽: 나무·꽃이 함께 있는 점토 집. 창이 좁아도 발자국과 겹치지 않도록 발자국보다 높은 곳에 세웁니다. 문이 오른쪽의 엄마를 향하도록 좌우 반전합니다. */}
            <div className="absolute bottom-[138px] left-[1%] w-[230px]">
                <Image src="/assets/images/main/journey-cottage.png" alt="" width={230} height={155} unoptimized className="-scale-x-100 drop-shadow-[0_10px_10px_rgb(60_100_30/0.25)]" />
                {/* 굴뚝 연기: 이미지의 굴뚝 위치에 맞춰 천천히 올라갑니다. */}
                {[0, 1, 2].map((index) => (
                    <span key={index} className="journey-smoke absolute left-[52px] -top-[14px] size-[14px] rounded-full bg-white" style={{ animationDelay: `-${index * 2}s` }} />
                ))}
            </div>

            {TULIPS.map(([left, bottom, width, color]) => (
                <svg key={left} viewBox="0 0 24 40" className="absolute drop-shadow-[0_3px_3px_rgb(60_100_30/0.25)]" style={{ left: `${left}%`, bottom, width }}>
                    <path d="M12 18 V38 M12 34 Q4 32 3 24 Q11 25 12 34 M12 34 Q20 32 21 24 Q13 25 12 34" stroke="#6fa94a" strokeWidth="2.4" fill="#8cc45f" strokeLinecap="round" />
                    <path d="M3 5 Q7 7 8 9 Q10 3 12 2 Q14 3 16 9 Q17 7 21 5 Q23 21 12 21 Q1 21 3 5 Z" fill={color} />
                </svg>
            ))}
        </>
    );
}
