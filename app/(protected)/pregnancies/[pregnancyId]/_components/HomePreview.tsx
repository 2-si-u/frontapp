"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { myPageRequest, type CareContext } from "@/api/user/my-page.api";
import { formatDayTitle, kstDateKey, kstTimeValue } from "@/lib/calender";
import { formatFullDate } from "@/lib/format";
import type { PregnancyHomeDTO } from "@/types/pregnancy/pregnancy-home.type";

export function CareTeam({ pregnancyId }: { pregnancyId: number }) {
    const care = useQuery({
        queryKey: ["my-care-context"],
        queryFn: ({ signal }) => myPageRequest<CareContext>("/pregnancies/care-context", { signal }),
    });
    const doctors = care.data?.requests.filter((row) => row.pregnancy_id === pregnancyId && row.status === "APPROVED" && row.doctor_available !== false) ?? [];
    return <section className="mt-10" aria-labelledby="care-team-heading">
        <div className="flex items-center justify-between">
            <h2 id="care-team-heading" className="text-lg font-bold">담당 의료진</h2>
            <Link href="/my#care-team" className="text-sm font-semibold text-brand-text">마이페이지에서 관리</Link>
        </div>
        {care.isPending ? <p role="status" className="mt-3 text-sm text-slate-600">담당 의료진을 불러오는 중이에요.</p>
            : care.isError ? <button className="mt-3 text-sm underline" onClick={() => void care.refetch()}>의료진 다시 불러오기</button>
            : doctors.length ? <ul className="mt-3 space-y-2">{doctors.map((row) => (
                <li key={row.id} className="rounded-xl bg-teal-50 px-4 py-3 text-sm"><strong>{row.doctor_name}</strong> · {row.doctor_hospital}</li>
            ))}</ul> : <p className="mt-3 text-sm text-slate-600">연결된 의료진이 없어요.</p>}
    </section>;
}

export function HomeSummary({ data }: { data: PregnancyHomeDTO }) {
    const next = data.upcoming_schedules[0];
    const date = next ? kstDateKey(next.scheduled_at) : null;
    const calendar = `/pregnancies/${data.pregnancy_id}/calendars`;
    return <aside className="col-span-12 rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-3" aria-labelledby="home-summary-heading">
        <h2 id="home-summary-heading" className="text-lg font-bold">임신 기록 요약</h2>
        <dl className="mt-5 space-y-4 rounded-2xl bg-slate-50 p-4 text-sm [&>div]:flex [&>div]:justify-between [&_dd]:font-bold">
            <div><dt>출산 예정일</dt><dd>{formatFullDate(data.due_date)}</dd></div>
            <div><dt>이달 일정</dt><dd>{data.counts.month_schedules}건</dd></div>
        </dl>
        <h3 className="mt-6 font-bold">가장 가까운 일정</h3>
        {next && date ? <Link href={`${calendar}?date=${date}`} className="mt-2 block rounded-2xl bg-teal-50 p-4 text-sm">
            <strong>{next.title}</strong>
            <span className="mt-2 block">{formatDayTitle(date)} · {kstTimeValue(next.scheduled_at)}</span>
        </Link> : <p className="mt-2 text-sm text-slate-600">다가오는 일정이 없어요.</p>}
    </aside>;
}
