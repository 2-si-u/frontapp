import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import MemberLink from "@/components/common/MemberLink";
import type { MainJourneyDTO, MainMonthScheduleDTO, MainStatus } from "@/types/main/main.type";

// 일정 날짜를 한국 시간 기준 "MM월 DD일"로 표시합니다.
const formatScheduleDate = (value: string) => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
    const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
    return `${pick("month")}월 ${pick("day")}일`;
};

// 일정 목록 자리에 표시할 안내 (목록이 없는 상태)
const NOTICES: Record<Exclude<MainStatus, "ready" | "guest">, string> = {
    loading: "일정을 불러오는 중이에요.",
    error: "일정을 불러오지 못했어요.",
    empty: "임신 정보를 등록하면 일정을 관리할 수 있어요.",
    waiting: "연결된 산모의 일정을 아직 볼 수 없어요.",
};

const rowClass = "grid h-25 grid-cols-[140px_minmax(0,1fr)_24px] items-center rounded-[10px] border border-line bg-surface pr-[23px] pl-[21px] text-[24px] text-ink";
const cardClass = "flex h-[267px] items-center gap-8 rounded-[30px] border border-line bg-surface pl-[62px] shadow-[0_2px_6px_rgb(0_0_0/0.16)] transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none";

// 가장 가까운 일정 강조 효과: 테두리를 따라 도는 빛 (Aceternity UI 의 Moving Border 방식, 색상 #FFD54F)
// 원본은 motion 라이브러리로 빛을 옮기지만, 여기서는 패키지 추가 없이 CSS offset-path 로 같은 움직임을 냅니다.
// 카드 위에 겹쳐 그리므로 카드의 크기와 간격은 바뀌지 않습니다. 동작 줄이기를 켜면 움직임 없는 노란 테두리만 남깁니다.
const HIGHLIGHT_STYLE = `
@keyframes schedule-border { to { offset-distance: 100%; } }
.schedule-border {
    position: absolute; inset: -1px; border-radius: inherit; padding: 3px; pointer-events: none;
    background: rgb(255 213 79 / 0.3);
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.schedule-border::before {
    content: ""; position: absolute; width: 80px; height: 80px; opacity: 0.8;
    background: radial-gradient(#FFD54F 40%, transparent 60%);
    offset-path: rect(0 100% 100% 0 round 10px); offset-rotate: 0deg;
    animation: schedule-border 8s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
    .schedule-border { background: #FFD54F; }
    .schedule-border::before { display: none; }
}
`;

// 현재 시각을 분 단위로 알려 줍니다. 화면을 켜 둔 채 일정 시간이 지나면 강조 대상이 다음 일정으로 넘어갑니다.
const subscribeMinute = (onChange: () => void) => {
    const timer = window.setInterval(onChange, 10_000);
    return () => window.clearInterval(timer);
};
const getMinute = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerMinute = () => null;

interface ScheduleSectionProps {
    status: MainStatus;
    journey: MainJourneyDTO | null;
    monthSchedule: MainMonthScheduleDTO | null;
    onRequireLogin?: (path: string) => void;
}

// "이 달의 일정"과 증상 일지·병원 기록 바로가기
export default function ScheduleSection({ status, journey, monthSchedule, onRequireLogin }: ScheduleSectionProps) {
    // 비로그인은 예시 일정을 정상 화면과 같은 모양으로 보여 줍니다.
    const hasSchedule = status === "ready" || status === "guest";
    // 임신 정보가 없으면 두 바로가기는 등록 화면으로 보냅니다. (비로그인은 middleware 가 로그인으로 이동)
    const base = journey ? `/pregnancies/${journey.pregnancy_id}` : null;
    // 산모 정보를 아직 볼 수 없는 보호자는 등록 화면 대신 마이페이지로 보냅니다.
    const fallbackHref = status === "waiting" ? "/my#linked-mothers" : "/pregnancies/new";
    const count = monthSchedule?.total_count ?? 0;
    const now = useSyncExternalStore(subscribeMinute, getMinute, getServerMinute);
    // 강조 대상은 지금 이후의 일정 중 가장 빠른 1건입니다. 비로그인 예시는 날짜가 고정돼 있어 첫 번째 카드를 강조합니다.
    const nextSchedule = status === "guest"
        ? monthSchedule?.items[0]
        : now === null ? undefined : monthSchedule?.items
            .filter((item) => Date.parse(item.scheduled_at) >= now)
            .sort((a, b) => Date.parse(a.scheduled_at) - Date.parse(b.scheduled_at))[0];
    const cards = [
        { title: "증상 일지", lines: ["매일의 컨디션과 증상을 기록하고", "변화를 살펴보세요."], href: base ? `${base}/symptoms` : fallbackHref, icon: "symptom-heart", width: 92, height: 84 },
        { title: "병원 기록 확인", lines: ["진료 검사, 처방, 의사 소견 등", "병원 기록을 한눈에 확인하세요."], href: base ? `${base}/records` : fallbackHref, icon: "record-clipboard", width: 88, height: 92 },
    ];

    return (
        <section className="relative h-[1040px] overflow-hidden" aria-labelledby="schedule-heading">
            <div className="relative mx-auto h-full w-330">
                {/* 장식 3개만 둥둥 떠다닙니다. 주기와 시작 시점을 다르게 하고, 동작 줄이기를 켜면 멈춥니다. */}
                <style>{"@keyframes schedule-float { 50% { transform: translateY(var(--float-y)); } }"}</style>
                <style>{HIGHLIGHT_STYLE}</style>
                {/* 장식 이미지는 표시 크기의 약 3배 해상도 원본을 쓰고, unoptimized 로 재압축 없이 선명하게 보여 줍니다. */}
                <Image src="/assets/images/main/schedule-trophy.png" alt="" width={64} height={66} unoptimized className="absolute top-[212px] -left-3 [--float-y:-8px] motion-safe:animate-[schedule-float_4.6s_ease-in-out_infinite]" />
                <Image src="/assets/images/main/schedule-party.png" alt="" width={74} height={77} unoptimized className="absolute top-[135px] left-[628px] [--float-y:-10px] motion-safe:animate-[schedule-float_5.4s_ease-in-out_-1.8s_infinite]" />
                <Image src="/assets/images/main/schedule-rainbow.png" alt="" width={82} height={49} unoptimized className="absolute top-[489px] left-[596px] [--float-y:-7px] motion-safe:animate-[schedule-float_5s_ease-in-out_-3.2s_infinite]" />

                {/* 제목과 설명은 커뮤니티 영역("이런 글이 인기있어요")과 같은 글씨를 씁니다. */}
                <h2 id="schedule-heading" className="absolute top-[279px] left-[113px] text-[56px] leading-[74px] font-bold tracking-[-0.03em] whitespace-nowrap text-ink">
                    {hasSchedule && count > 0 ? (
                        <>이 달의 일정 <span className="bg-linear-to-t from-primary from-0% via-primary via-22% to-transparent to-22%">{count}건</span>이 있어요</>
                    ) : hasSchedule ? "이 달의 일정이 없어요" : "이 달의 일정"}
                </h2>
                <p className="absolute top-[361px] left-[121px] w-[580px] text-[22px] leading-[33px] break-keep text-mute">
                    캘린더에 등록한 일정과 병원 예약을 모아 보여 드려요.<br />
                    일정을 누르면 캘린더에서 자세히 확인할 수 있어요!
                </p>

                <div className="absolute top-[173px] left-[780px] w-[424px]" aria-live="polite">
                    <p className="mb-3 text-base leading-[26px] text-ink">
                        {hasSchedule ? `이 달의 일정 ${count}건이 있어요` : "이 달의 일정"}
                    </p>
                    {hasSchedule && monthSchedule && monthSchedule.items.length > 0 ? (
                        <ul className="space-y-2.5">
                            {monthSchedule.items.map((item) => {
                                const isNext = item === nextSchedule;
                                return (
                                <li key={`${item.source}-${item.id}`}>
                                    <MemberLink
                                        href={base ? `${base}/calendars?source=${item.source}&scheduleId=${item.id}` : "/pregnancies/new"}
                                        onRequireLogin={onRequireLogin}
                                        className={`${rowClass} transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary${isNext ? " relative" : ""}`}>
                                        <time dateTime={item.scheduled_at} className="font-bold">{formatScheduleDate(item.scheduled_at)}</time>
                                        <span className="truncate pr-4 font-bold" title={item.title}>{item.title}</span>
                                        {isNext && <span aria-hidden="true" className="schedule-border" />}
                                    </MemberLink>
                                </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="flex h-[320px] flex-col items-center justify-center gap-5 rounded-[10px] border border-line px-8 text-center">
                            <p className="text-title break-keep text-mute">{status === "ready" || status === "guest" ? "이번 달에 등록된 일정이 없어요." : NOTICES[status]}</p>
                            {status === "ready" && base && (
                                <Link href={`${base}/calendars`} className="rounded-pill bg-primary px-6 py-2.5 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">캘린더 보기</Link>
                            )}
                        </div>
                    )}
                </div>

                <div className="absolute top-[627px] left-[112px] grid w-[1096px] grid-cols-2 gap-[26px]">
                    {cards.map(({ title, lines, href, icon, width, height }) => (
                        <MemberLink key={title} href={href} onRequireLogin={onRequireLogin} className={cardClass}>
                            {/* 바로가기 카드 아이콘. 약 3배 해상도 원본을 재압축 없이(unoptimized) 선명하게 보여 줍니다. */}
                            <Image src={`/assets/images/main/${icon}.png`} alt="" width={width} height={height} unoptimized />
                            <span>
                                <span className="block text-[28px] leading-[42px] font-extrabold text-ink">{title}</span>
                                <span className="mt-3 block text-[20px] leading-[33px] text-mute">{lines[0]}<br />{lines[1]}</span>
                            </span>
                        </MemberLink>
                    ))}
                </div>
            </div>
        </section>
    );
}
