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
};

const rowClass = "grid h-25 grid-cols-[140px_minmax(0,1fr)_24px] items-center rounded-[10px] border border-line bg-surface pr-[23px] pl-[21px] text-[24px] text-ink";
const cardClass = "flex h-[267px] items-center gap-8 rounded-[30px] border border-line bg-surface pl-[62px] shadow-[0_2px_6px_rgb(0_0_0/0.16)] transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none";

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
    const count = monthSchedule?.total_count ?? 0;
    const cards = [
        { title: "증상 일지", lines: ["매일의 컨디션과 증상을 기록하고", "변화를 살펴보세요."], href: base ? `${base}/symptoms` : "/pregnancies/new", icon: "symptom-heart", width: 92, height: 84 },
        { title: "병원 기록 확인", lines: ["진료 검사, 처방, 의사 소견 등", "병원 기록을 한눈에 확인하세요."], href: base ? `${base}/records` : "/pregnancies/new", icon: "record-clipboard", width: 88, height: 92 },
    ];

    return (
        <section className="relative h-[1040px] overflow-hidden" aria-labelledby="schedule-heading">
            <div className="relative mx-auto h-full w-330">
                {/* 장식 3개만 둥둥 떠다닙니다. 주기와 시작 시점을 다르게 하고, 동작 줄이기를 켜면 멈춥니다. */}
                <style>{"@keyframes schedule-float { 50% { transform: translateY(var(--float-y)); } }"}</style>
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
                            {monthSchedule.items.map((item) => (
                                <li key={`${item.source}-${item.id}`}>
                                    <MemberLink
                                        href={base ? `${base}/calendars?source=${item.source}&scheduleId=${item.id}` : "/pregnancies/new"}
                                        onRequireLogin={onRequireLogin}
                                        className={`${rowClass} transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}>
                                        <time dateTime={item.scheduled_at} className="font-bold">{formatScheduleDate(item.scheduled_at)}</time>
                                        <span className="truncate pr-4 font-bold" title={item.title}>{item.title}</span>
                                        <span aria-hidden="true" className="h-[26px] w-6 rounded-full bg-surface-alt" />
                                    </MemberLink>
                                </li>
                            ))}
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
