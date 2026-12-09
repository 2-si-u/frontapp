"use client";

import { HeartPulse, Leaf } from "lucide-react";
import { useSupportPolicies } from "@/hooks/support/useSupportPolicies";

interface GuideHeroProps {
    total: number;
    benefitCount: number;
    updatedAt: string | null; // "2026.11.16" 형식
}

// 상단 배너. 안내 글 개수에 지원 사업 수를 더해 보여 줍니다.
export default function GuideHero({ total, benefitCount, updatedAt }: GuideHeroProps) {
    const { data } = useSupportPolicies({ category: "", medical: false, region: "", keyword: "", sort: "LATEST", page: 1, limit: 1 });
    const policyCount = data?.total_count ?? 0;
    const synced = data?.items?.[0]?.lastSyncedAt;
    // 지원 사업을 불러왔으면 마지막 수집일을, 아니면 안내 글의 수집일을 씁니다.
    const updated = synced ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(synced)).slice(5).replace("-", ".") : updatedAt?.slice(5);
    const stats = [
        ["정보", `${(total + policyCount).toLocaleString("ko-KR")}개`],
        ["지원 혜택", `${(benefitCount + policyCount).toLocaleString("ko-KR")}개`],
        ...(updated ? [["최근 업데이트", updated]] : []),
    ];

    return (
        <section aria-labelledby="guide-title" className="relative mt-5 h-118 overflow-hidden rounded-[40px] bg-linear-to-br from-[#DDF7EE] via-[#E9F5FF] to-[#F1ECFF] px-28.5 pt-15.5">
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-bold text-[#00CBA8]"><span aria-hidden="true" className="size-2 rounded-full bg-[#00CBA8]" />NESTEP GUIDE</span>
            <h1 id="guide-title" className="mt-4 font-nanum-square-round text-[44px] leading-[1.3] font-extrabold">
                새로운 시작을 위한<br /><span className="text-[#00CBA8]">임신·출산</span> 정보, 한곳에
            </h1>
            <p className="mt-6 text-base leading-7 text-[#4E5968]">
                차근차근 준비하는 건강 정보부터 우리 가족을 위한 지원 혜택까지.<br />지금 필요한 정보를 가볍게 살펴보세요.
            </p>
            <ul className="mt-6 flex gap-2.5">
                {stats.map(([label, value]) => <li key={label} className="rounded-full bg-white/70 px-4 py-1.5 text-sm text-[#4E5968]">{label} <strong className="text-[#1B2330]">{value}</strong></li>)}
            </ul>
            {/* 장식 그림: 시안의 좌표에 맞춰 배치 */}
            <div aria-hidden="true">
                <div className="absolute top-22 left-235 size-62.5 rounded-full bg-white/70" />
                <div className="absolute top-19.5 left-293 size-14.5 rounded-full bg-[#FFD95A]" />
                <div className="absolute top-28 left-242.5 h-46 w-42.5 rounded-[28px] bg-white p-5">
                    <div className="flex h-18 items-center justify-center rounded-[20px] bg-[#FFE27A]"><Leaf className="size-7 text-[#1B2330]" strokeWidth={1.75} /></div>
                    <div className="mt-3.5 h-2.5 rounded-full bg-[#D8EEE7]" /><div className="mt-3.5 h-2.5 w-3/4 rounded-full bg-[#D8EEE7]" /><div className="mt-3.5 h-2.5 w-5/6 rounded-full bg-[#D8EEE7]" />
                </div>
                <div className="absolute top-51.5 left-275 flex size-28 items-center justify-center rounded-[32px] bg-[#8B7CF6] shadow-[0_12px_24px_rgba(139,124,246,0.25)]"><HeartPulse className="size-9 text-white" strokeWidth={2} /></div>
                <div className="absolute top-68.5 left-217.5 flex h-10.5 items-center gap-2 rounded-full bg-white pr-4 pl-2 text-[13px] font-bold shadow-[0_6px_18px_rgba(27,35,48,0.06)]"><span className="size-5.5 rounded-full bg-[#FFB4C2]" />오늘의 체크 3개</div>
            </div>
        </section>
    );
}
