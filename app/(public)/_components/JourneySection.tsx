import Image from "next/image";
import Link from "next/link";
import type { MainJourneyDTO, MainStatus } from "@/types/main/main.type";

// 타임라인의 눈금 주차와 가로 위치(px, 1320 본문 기준). 시안처럼 구간 폭이 모두 같습니다.
const MILESTONES = [
    { week: 1, x: 11 },
    { week: 10, x: 335 },
    { week: 20, x: 660 },
    { week: 30, x: 985 },
    { week: 40, x: 1310 },
];

const TOTAL_WEEKS = 40;
const BAR_END_X = MILESTONES[MILESTONES.length - 1].x;

// 아기가 산모 일러스트와 겹치지 않는 가장 왼쪽 위치. 이보다 적게 남으면 아기는 엄마 곁에 머뭅니다.
const BABY_MIN_X = 235;
// 말풍선이 산모 얼굴을 가리거나 화면 밖으로 나가지 않는 중심 위치 범위 (꼬리는 계속 아기를 가리킵니다)
const BUBBLE_MIN_X = 310;
const BUBBLE_MAX_X = 1200;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// 주차 눈금 값(소수 포함)을 타임라인 위의 가로 위치로 바꿉니다.
const weekToX = (week: number) => {
    const next = MILESTONES.findIndex((item) => week <= item.week);
    if (next === 0) return MILESTONES[0].x;
    if (next === -1) return MILESTONES[MILESTONES.length - 1].x;
    const from = MILESTONES[next - 1];
    const to = MILESTONES[next];
    return from.x + ((week - from.week) / (to.week - from.week)) * (to.x - from.x);
};

const formatDueDate = (value: string) => {
    const [year, month, day] = value.split("-");
    return `${year}년 ${month}월 ${day}일`;
};

// 개인 정보를 보여줄 수 없는 상태에서 카드 안에 표시할 안내
const NOTICES = {
    guest: { text: "로그인하면 우리 아기의 주수와 예정일을 확인할 수 있어요.", label: "로그인", href: "/login" },
    empty: { text: "임신 정보를 등록하면 40주 여정이 시작돼요.", label: "임신 정보 등록", href: "/pregnancies/new" },
};

const actionClass = "inline-flex h-11 shrink-0 items-center rounded-pill bg-primary px-6 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

interface JourneySectionProps {
    status: MainStatus;
    journey: MainJourneyDTO | null;
    onRetry: () => void;
}

// "우리의 40주 여정": 현재 주수·예정일 카드와 주차 타임라인
export default function JourneySection({ status, journey, onRetry }: JourneySectionProps) {
    const weeks = journey ? `${journey.gestational_weeks}주 ${journey.gestational_days}일` : "";
    // 출산까지의 카운트다운: 아기는 "남은 주차"(40 - 지난 주차) 눈금에 있고, 주차가 늘수록 왼쪽의 엄마에게 다가갑니다.
    const elapsed = journey ? Math.min(TOTAL_WEEKS, journey.gestational_weeks + journey.gestational_days / 7) : 0;
    // 초록색(지난 주차)은 fillX 부터 오른쪽 끝까지, 회색(남은 주차)은 그 왼쪽입니다.
    const fillX = elapsed > 0 ? weekToX(TOTAL_WEEKS - elapsed) : BAR_END_X;
    const babyX = Math.max(BABY_MIN_X, fillX);
    const bubbleShift = clamp(babyX, BUBBLE_MIN_X, BUBBLE_MAX_X) - babyX;
    const remainingDays = journey ? Math.max(0, TOTAL_WEEKS * 7 - (journey.gestational_weeks * 7 + journey.gestational_days)) : TOTAL_WEEKS * 7;
    const progressText = journey
        ? `임신 ${weeks}, 40주까지 ${Math.floor(remainingDays / 7)}주 ${remainingDays % 7}일 남음`
        : "임신 주차 정보 없음";

    return (
        <section className="relative h-[962px] overflow-hidden bg-sub-1" aria-labelledby="journey-heading">
            {/* 아래쪽의 완만한 흰 언덕 */}
            <svg aria-hidden="true" viewBox="0 0 1920 292" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[292px] w-full fill-surface">
                <path d="M0 210 Q960 -210 1920 210 V292 H0 Z" />
            </svg>
            <div className="relative mx-auto h-full w-330">
                <p className="absolute inset-x-0 top-[149px] flex items-center justify-center gap-2 text-title font-extrabold text-ink">
                    <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
                    MY PREGNANCY JOURNEY
                </p>
                <h2 id="journey-heading" className="absolute inset-x-0 top-[194px] text-center font-nanum-square-round text-[52px] leading-[70px] font-extrabold text-ink">우리의 40주 여정</h2>
                <p className="absolute inset-x-0 top-[273px] text-center text-[20px] leading-[30px] text-ink">하루하루 더 가까워지는 엄마와 아기의 특별한 여정을 함께해요.</p>

                <div className="absolute top-[363px] left-[274px] flex h-[177px] w-[772px] items-center rounded-[20px] bg-white/50" aria-live="polite">
                    {status === "guest" || status === "empty" ? (
                        <div className="flex w-full items-center justify-between gap-8 px-14">
                            <p className="text-[20px] font-bold break-keep text-ink">{NOTICES[status].text}</p>
                            <Link href={NOTICES[status].href} className={actionClass}>{NOTICES[status].label}</Link>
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

                <Image src="/assets/images/main/journey-heart.png" alt="" width={70} height={66} className="absolute top-[366px] -left-[72px]" />
                <Image src="/assets/images/main/journey-squiggle.png" alt="" width={76} height={58} className="absolute top-[190px] left-[1346px]" />
                <Image src="/assets/images/main/journey-mom.png" alt="" width={223} height={335} unoptimized className="absolute top-[478px] left-[2px]" />

                {journey && (
                    <div className="absolute top-[565px] w-[276px] -translate-x-1/2" style={{ left: babyX }}>
                        <p className="flex h-[66px] items-center justify-center rounded-pill bg-surface font-nanum-square-round text-[32px] font-extrabold whitespace-nowrap text-mute" style={{ transform: `translateX(${bubbleShift}px)` }}>
                            지금, {weeks}
                        </p>
                        <span aria-hidden="true" className="absolute top-[66px] left-1/2 -translate-x-1/2 border-x-[11px] border-t-[18px] border-x-transparent border-t-surface" />
                        <Image src="/assets/images/main/journey-baby.png" alt="" width={153} height={185} unoptimized className="mx-auto mt-[18px]" />
                    </div>
                )}

                <div role="progressbar" aria-label="40주 임신 여정" aria-valuemin={0} aria-valuemax={TOTAL_WEEKS} aria-valuenow={elapsed} aria-valuetext={progressText} className="absolute inset-x-0 top-[892px] h-[62px]">
                    {MILESTONES.map(({ week, x }, index) => {
                        const barLeft = x + 20;
                        const barWidth = index < MILESTONES.length - 1 ? MILESTONES[index + 1].x - x - 40 : 0;
                        const filledWidth = elapsed > 0 ? clamp(barLeft + barWidth - fillX, 0, barWidth) : 0;
                        return (
                            <div key={week} aria-hidden="true">
                                <span className={`absolute top-0 h-[22px] w-5 -translate-x-1/2 rounded-full ${elapsed > 0 && x >= fillX ? "bg-primary" : "bg-track"}`} style={{ left: x }} />
                                {barWidth > 0 && (
                                    <span className="absolute top-px h-5 overflow-hidden rounded-pill bg-track" style={{ left: barLeft, width: barWidth }}>
                                        <span className="absolute inset-y-0 right-0 bg-primary" style={{ width: filledWidth }} />
                                    </span>
                                )}
                                <span className="absolute top-[34px] -translate-x-1/2 text-[20px] whitespace-nowrap text-mute-light" style={{ left: x }}>{week}주</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
