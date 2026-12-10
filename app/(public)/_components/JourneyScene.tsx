import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MainJourneyDTO, MainStatus } from "@/types/main/main.type";
import JourneyBaby from "./JourneyBaby";
import "./journey-section.css";

// 타임라인의 눈금 주차와 가로 위치(px, 1320 본문 기준). 시안처럼 구간 폭이 모두 같습니다.
// 타임라인은 1123 에서 끝나고, 그 오른쪽(본문 안)에 엄마가 섭니다. 좁은 화면에서도 엄마가 잘리지 않습니다.
const MILESTONES = [
    { week: 1, x: 11 },
    { week: 10, x: 289 },
    { week: 20, x: 567 },
    { week: 30, x: 845 },
    { week: 40, x: 1123 },
];

const TOTAL_WEEKS = 40;
const BAR_START_X = MILESTONES[0].x;

// 엄마는 타임라인 끝의 오른쪽에 서고, 40주가 되면 아기가 타임라인 끝에서 엄마를 만납니다.
// 아기가 산모 일러스트와 겹치지 않는 가장 오른쪽 위치
const BABY_MAX_X = 1043;

// 아기가 걸어온 발자국의 배치 값(px)
const FOOTPRINT_STEP = 52; // 발자국 사이의 가로 보폭
const FOOTPRINT_GAP = 68; // 아기 중심에서 마지막 발자국 중심까지의 거리. 뒷발 바로 뒤에 찍힙니다.
const FOOTPRINT_HALF = 16; // 발자국 너비(32px)의 절반
const FOOTPRINT_FADE = [0.35, 0.65]; // 가장 오래된 두 발자국의 투명도

// 주차 눈금 값(소수 포함)을 타임라인 위의 가로 위치로 바꿉니다.
const weekToX = (week: number) => {
    const next = MILESTONES.findIndex((item) => week <= item.week);
    if (next === 0) return MILESTONES[0].x;
    if (next === -1) return MILESTONES[MILESTONES.length - 1].x;
    const from = MILESTONES[next - 1];
    const to = MILESTONES[next];
    return from.x + ((week - from.week) / (to.week - from.week)) * (to.x - from.x);
};

// 아기와 발자국의 화면 위치. 1주 출발점과 40주 도착점은 그대로 두고, 중간 주차는 더 왼쪽에 놓습니다.
const BAR_END_X = MILESTONES[MILESTONES.length - 1].x;
const POSITION_CURVE = 2.1; // 클수록 중간 주차가 왼쪽으로 갑니다.
const toDisplayX = (x: number) => BAR_START_X + (BAR_END_X - BAR_START_X) * ((x - BAR_START_X) / (BAR_END_X - BAR_START_X)) ** POSITION_CURVE;

const formatDueDate = (value: string) => {
    const [year, month, day] = value.split("-");
    return `${year}년 ${month}월 ${day}일`;
};

// ── 동산 ── viewBox 1920×292 기준. 가운데가 솟은 완만한 곡선입니다.
const HILL_EDGE = 150; // 양 끝의 높이(y)
const HILL_BEND = -10; // 곡선 조절점. 정상의 높이는 (HILL_EDGE + HILL_BEND) / 2
const HILL_PATH = `M0 ${HILL_EDGE} Q960 ${HILL_BEND} 1920 ${HILL_EDGE} V292 H0 Z`;
const crestY = (x: number) => HILL_EDGE - 2 * (x / 1920) * (1 - x / 1920) * (HILL_EDGE - HILL_BEND);

// 동산 위의 덤불: [왼쪽(%), 바닥에서의 높이(px), 너비(px)]. 위 화면의 점토 느낌에 맞춰 둥글게 그립니다.
// 늘어나는 배경 SVG 와 따로 두어 화면이 넓어도 찌그러지지 않습니다.
const BUSHES = [
    [-2, 104, 150], [6.5, 150, 76], [13, 168, 46], [84, 164, 54], [90.5, 138, 104], [97, 100, 140],
] as const;

// 작은 꽃: [왼쪽(%), 바닥에서의 높이(px), 크기(px)]. 발자국이 지나는 길은 비웁니다.
const FLOWERS = [
    [3, 66, 22], [8, 112, 16], [11, 48, 18], [17, 128, 13], [21, 40, 20], [34, 46, 15], [47, 62, 18],
    [55, 36, 14], [58, 138, 12], [66, 58, 20], [72, 120, 13], [83, 52, 17], [88, 96, 15], [94, 40, 22],
] as const;

// 흩날리는 흰 꽃잎: [시작 위치(%), 크기(px), 떨어지는 시간(초), 시작 시점(초), 각도(세로 기준, 도)]
// 왼쪽 아래로 날아가므로 시작 위치는 오른쪽에서 재고, 일부는 화면 오른쪽 바깥에서 출발합니다.
const PETALS = [
    [-30, 14, 17, 2, 36], [-22, 11, 14, 9, 31], [-15, 17, 20, 13, 38], [-6, 10, 16, 5, 24],
    [2, 13, 19, 16, 33], [9, 9, 15, 11, 18], [17, 15, 21, 3, 29], [25, 10, 18, 14, 22],
    [33, 14, 16, 7, 35], [41, 9, 14, 1, 16], [50, 16, 19, 10, 27], [58, 12, 15, 4, 20],
    [66, 15, 18, 15, 32], [74, 11, 17, 8, 15], [82, 12, 22, 19, 25], [89, 10, 21, 18, 19],
] as const;
const PETAL_FALL = 930; // 꽃잎이 떨어지는 높이(px). CSS 의 journey-petal-fall 과 맞춥니다.

// 걷는 길도 동산처럼 휩니다. 출발점(0)에서 올라가 본문 가운데(660)가 가장 높습니다.
const PATH_RISE = 60;
const pathLift = (x: number) => -PATH_RISE * (1 - ((x - 660) / 660) ** 2);
const pathAngle = (x: number) => (Math.atan((2 * PATH_RISE * (x - 660)) / 660 ** 2) * 180) / Math.PI;
const MOM_CENTER_X = 1216;

const actionClass ="inline-flex h-11 shrink-0 items-center rounded-pill bg-primary px-6 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

interface JourneySectionProps {
    status: MainStatus;
    journey: MainJourneyDTO | null;
    onRetry: () => void;
}

// "우리의 40주 여정": 현재 주수·예정일 카드와 주차 타임라인
export default function JourneyScene({ status, journey, onRetry }: JourneySectionProps) {
    const weeks = journey ? `${journey.gestational_weeks}주 ${journey.gestational_days}일` : "";
    // 발자국은 왼쪽에서 오른쪽으로 이어집니다. 아기는 지난 주차 위치에 있고, 주차가 늘수록 오른쪽의 엄마에게 다가갑니다.
    const elapsed = journey ? Math.min(TOTAL_WEEKS, journey.gestational_weeks + journey.gestational_days / 7) : 0;
    // fillX 는 현재 주차의 화면 위치입니다.
    const fillX = elapsed > 0 ? toDisplayX(weekToX(elapsed)) : BAR_START_X;
    const babyX = Math.min(BABY_MAX_X, fillX);
    // 아기 뒷발 바로 뒤에서부터 출발점까지 거꾸로 세어 발자국 개수를 정합니다.
    const lastFootprintX = babyX - FOOTPRINT_GAP;
    const footprintCount = elapsed > 0 ? Math.max(0, Math.floor((lastFootprintX - BAR_START_X - FOOTPRINT_HALF) / FOOTPRINT_STEP) + 1) : 0;
    const remainingDays = journey ? Math.max(0, TOTAL_WEEKS * 7 - (journey.gestational_weeks * 7 + journey.gestational_days)) : TOTAL_WEEKS * 7;
    const progressText = journey
        ? `임신 ${weeks}, 40주까지 ${Math.floor(remainingDays / 7)}주 ${remainingDays % 7}일 남음`
        : "임신 주차 정보 없음";

    return (
        <section className="relative h-[962px] overflow-hidden bg-sub-1" aria-labelledby="journey-heading">
            {/* 아래쪽의 완만한 동산: 햇빛 번짐 → 뒤쪽 능선 → 앞쪽 동산 → 아래는 다음 화면의 흰색으로 풀어 줍니다. */}
            <svg aria-hidden="true" viewBox="0 0 1920 292" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[292px] w-full overflow-visible">
                <defs>
                    <linearGradient id="journey-hill-back" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#e9f39a" />
                        <stop offset="0.6" stopColor="#c3e287" />
                    </linearGradient>
                    <linearGradient id="journey-hill" gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="292">
                        <stop offset="0" stopColor="#cdea8c" />
                        <stop offset="0.35" stopColor="#aed877" />
                        <stop offset="0.72" stopColor="#99cb6c" />
                        <stop offset="0.86" stopColor="#c6e2a8" />
                        <stop offset="1" stopColor="#fff" />
                    </linearGradient>
                    <radialGradient id="journey-clay" cx="0.38" cy="0.28" r="0.8">
                        <stop offset="0" stopColor="#d8f09a" />
                        <stop offset="0.55" stopColor="#9fd06a" />
                        <stop offset="1" stopColor="#74ad4c" />
                    </radialGradient>
                    <filter id="journey-soft" x="-20%" y="-60%" width="140%" height="220%">
                        <feGaussianBlur stdDeviation="14" />
                    </filter>
                </defs>
                <path d={HILL_PATH} fill="#fffbd0" filter="url(#journey-soft)" transform="translate(0 -14)" />
                <path d="M0 126 C300 60 640 92 960 100 S1580 40 1920 108 V292 H0 Z" fill="url(#journey-hill-back)" />
                <path d={HILL_PATH} fill="url(#journey-hill)" />
                {/* 능선에 닿는 햇빛과 언덕의 볼륨 */}
                <path d={`M0 ${HILL_EDGE + 3} Q960 ${HILL_BEND + 3} 1920 ${HILL_EDGE + 3}`} fill="none" stroke="#f6ffc9" strokeWidth="14" opacity="0.8" filter="url(#journey-soft)" />
                <g filter="url(#journey-soft)">
                    <ellipse cx="520" cy="150" rx="420" ry="34" fill="#e4f6a4" opacity="0.7" />
                    <ellipse cx="1460" cy="168" rx="380" ry="30" fill="#e4f6a4" opacity="0.55" />
                    <ellipse cx="1000" cy="236" rx="620" ry="22" fill="#7fb553" opacity="0.3" />
                </g>
            </svg>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {BUSHES.map(([left, bottom, width]) => (
                    <svg key={left} viewBox="0 0 120 70" className="absolute drop-shadow-[0_8px_8px_rgb(60_100_30/0.22)]" style={{ left: `${left}%`, bottom, width }}>
                        <g fill="url(#journey-clay)">
                            <circle cx="28" cy="46" r="23" />
                            <circle cx="92" cy="48" r="21" />
                            <circle cx="60" cy="34" r="33" />
                        </g>
                    </svg>
                ))}
                {FLOWERS.map(([left, bottom, size]) => (
                    <svg key={left} viewBox="0 0 24 24" className="absolute drop-shadow-[0_3px_3px_rgb(60_100_30/0.25)]" style={{ left: `${left}%`, bottom, width: size, height: size * 0.8 }} preserveAspectRatio="none">
                        <g fill="#fff">
                            {[0, 72, 144, 216, 288].map((angle) => <circle key={angle} cx="12" cy="6" r="5.4" transform={`rotate(${angle} 12 12)`} />)}
                        </g>
                        <circle cx="12" cy="12" r="4.4" fill="#ffd34d" />
                    </svg>
                ))}
            </div>
            {/* 흩날리는 꽃잎. 글자·카드보다 먼저 그려 뒤로 지나갑니다. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {PETALS.map(([left, size, duration, delay, angle]) => (
                    <span
                        key={left}
                        className="journey-petal"
                        style={{ right: `${left}%`, width: size * 1.5, height: size * 1.23, "--drift": `${-Math.round(PETAL_FALL * Math.tan((angle * Math.PI) / 180))}px`, animationDuration: `${duration}s, ${duration / 4}s`, animationDelay: `-${delay}s, -${delay}s` } as CSSProperties}
                    />
                ))}
            </div>
            <div className="relative mx-auto h-full w-330">
                <p className="absolute inset-x-0 top-[149px] flex items-center justify-center gap-2 text-title font-extrabold text-ink">
                    <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
                    MY PREGNANCY JOURNEY
                </p>
                <h2 id="journey-heading" className="absolute inset-x-0 top-[194px] text-center text-[56px] leading-[70px] font-bold text-ink">우리의 40주 여정</h2>
                <p className="absolute inset-x-0 top-[273px] text-center text-[20px] leading-[30px] text-ink">하루하루 더 가까워지는 엄마와 아기의 특별한 여정을 함께해요.</p>

                <div className="absolute top-[363px] left-[274px] flex h-[177px] w-[772px] items-center rounded-[20px] bg-white/50" aria-live="polite">
                    {status === "empty" ? (
                        <div className="flex w-full items-center justify-between gap-8 px-14">
                            <p className="text-[20px] font-bold break-keep text-ink">임신 정보를 등록하면 40주 여정이 시작돼요.</p>
                            <Link href="/pregnancies/new" className={actionClass}>임신 정보 등록</Link>
                        </div>
                    ) : status === "error" ? (
                        <div className="flex w-full items-center justify-between gap-8 px-14" role="alert">
                            <p className="text-[20px] font-bold text-ink">여정 정보를 불러오지 못했어요.</p>
                            <button type="button" onClick={onRetry} className={actionClass}>다시 시도</button>
                        </div>
                    ) : (
                        <dl className="grid w-full grid-cols-[330px_1fr] pl-[78px]">
                            <div className="flex items-center gap-[27px]">
                                <Image src="/assets/images/main/journey-leaf.png" alt="" width={70} height={72} />
                                <div>
                                    <dt className="text-[17px] font-bold text-mute">지금 우리 아기는</dt>
                                    <dd className="mt-2 text-[24px] font-extrabold whitespace-nowrap text-ink">{journey ? `${weeks} 이에요` : "확인 중…"}</dd>
                                </div>
                            </div>
                            <div className="flex items-center gap-[17px]">
                                <Image src="/assets/images/main/journey-calendar.png" alt="" width={72} height={74} />
                                <div>
                                    <dt className="text-[17px] font-bold text-mute">예정일</dt>
                                    <dd className="mt-2 text-[24px] font-extrabold whitespace-nowrap text-ink">{journey ? formatDueDate(journey.due_date) : "확인 중…"}</dd>
                                </div>
                            </div>
                        </dl>
                    )}
                </div>

                <Image src="/assets/images/main/journey-heart.png" alt="" width={70} height={66} className="absolute top-[366px] -left-[72px] journey-heart-float" />
                <Image src="/assets/images/main/journey-squiggle.png" alt="" width={76} height={58} className="absolute top-[190px] left-[1346px] journey-squiggle-sway" />
                <span aria-hidden="true" className="absolute top-[852px] left-[1136px] h-[28px] w-[160px] rounded-[50%] bg-[#4f7f2c]/35 blur-md" style={{ marginTop: pathLift(MOM_CENTER_X) }} />
                <Image src="/assets/images/main/journey-mom.png" alt="" width={207} height={374} className="absolute top-[497px] left-[1113px] -scale-x-100 journey-mom-breath" style={{ marginTop: pathLift(MOM_CENTER_X) }} />

                {journey && (
                    <div className="absolute top-[565px] w-[276px] -translate-x-1/2" style={{ left: babyX, marginTop: pathLift(babyX) }}>
                        <span aria-hidden="true" className="absolute bottom-[-6px] left-1/2 h-[22px] w-[110px] -translate-x-1/2 rounded-[50%] bg-[#4f7f2c]/35 blur-md" />
                        <div className="relative">
                            <JourneyBaby />
                        </div>
                    </div>
                )}

                <div role="progressbar" aria-label="40주 임신 여정" aria-valuemin={0} aria-valuemax={TOTAL_WEEKS} aria-valuenow={elapsed} aria-valuetext={progressText} className="absolute inset-x-0 top-[892px] h-[62px] drop-shadow-[0_2px_2px_rgb(50_90_20/0.45)]">
                    {/* index 0 이 아기에게 가장 가까운 발자국입니다. 두 발이 번갈아 찍히고 오래된 것일수록 흐립니다. */}
                    {Array.from({ length: footprintCount }, (_, index) => {
                        const x = lastFootprintX - index * FOOTPRINT_STEP;
                        return (
                            <span
                                key={index}
                                aria-hidden="true"
                                className={`journey-footprint ${index % 2 === 0 ? "journey-footprint-right" : "journey-footprint-left"}`}
                                style={{ left: x, marginTop: pathLift(x), rotate: `${pathAngle(x)}deg`, opacity: FOOTPRINT_FADE[footprintCount - 1 - index] ?? 1 }}
                            />
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
