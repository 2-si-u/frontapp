"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ClipboardList } from "lucide-react";
import { getPrenatalRecord, recordQueryKey, type PrenatalRecordDetail } from "@/api/pregnancies/prenatal-record.api";
import { formatDayTitle, formatTimeLabel, kstDateKey } from "@/lib/calender";

export const cardClass = "rounded-feed-lg border border-line bg-surface px-8.5 py-9";
const buttonClass = "inline-flex min-h-12 items-center justify-center rounded-full bg-brand px-6 text-[20px] font-bold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand";

export function RecordNotice({ children }: { children: string }) {
    return <div className="grid min-h-52 content-center justify-items-center gap-4 rounded-2xl bg-slate-50 p-6 text-center text-[20px] text-mute">
        <ClipboardList className="size-9 text-brand-text" aria-hidden="true" />
        <p>{children}</p>
    </div>;
}

function Identity({ record }: { record: PrenatalRecordDetail }) {
    const fields = [["진료기관", record.hospital_name], ["의료진", record.doctor_name], ["진료 과목", record.department]];
    return <dl className="grid gap-3 sm:grid-cols-3">
        {fields.filter(([, value]) => value?.trim()).map(([label, value]) => <div key={label} className="min-w-0 rounded-2xl bg-brand-subtle/65 px-4 py-3">
            <dt className="text-[20px] text-mute">{label}</dt>
            <dd className="mt-1 wrap-anywhere font-bold">{value}</dd>
        </div>)}
    </dl>;
}

export default function RecordDetails({ pregnancyId, id, preview = false }: { pregnancyId: string; id: number; preview?: boolean }) {
    const base = `/pregnancies/${encodeURIComponent(pregnancyId)}`;
    const query = useQuery({
        queryKey: recordQueryKey(pregnancyId, id),
        queryFn: ({ signal }) => getPrenatalRecord(pregnancyId, id, signal),
        retry: false,
        refetchOnMount: "always",
    });
    if (query.isPending) return <p role="status" className="py-9 text-[20px] text-mute">진료기록을 불러오는 중이에요.</p>;
    if (query.isError) return <div role="alert" className={preview ? "" : cardClass}>
        <p>{query.error.message}</p>
        <button className="mt-4 text-[20px] font-bold text-brand-text underline" onClick={() => void query.refetch()}>다시 시도</button>
        {!preview && <Link className="ml-4 text-[20px] underline" href={`${base}/records`}>목록으로</Link>}
    </div>;
    const record = query.data;
    const date = `${record.visit_date.slice(0, 4)}년 ${formatDayTitle(record.visit_date)}`;
    const nextVisit = record.next_visit;
    const nextDate = nextVisit ? kstDateKey(nextVisit.scheduled_at) : "";
    const notes = record.notes?.trim();
    const results = record.test_results?.trim();

    if (preview) return <div className="space-y-5">
        <div>
            <h3 className="wrap-anywhere text-2xl font-extrabold">{record.title}</h3>
            <p className="mt-2 text-[20px] text-mute">{date}</p>
        </div>
        <Identity record={record} />
        {notes && <div><h4 className="mb-2 font-bold">검진 내용</h4><p className="line-clamp-4 whitespace-pre-wrap wrap-anywhere text-[20px] leading-8 text-mute">{notes}</p></div>}
        <Link href={`${base}/records/${record.id}`} className={`${buttonClass} w-full`}>진료기록 자세히 보기</Link>
    </div>;

    return <article className="space-y-6 text-[20px] text-ink">
        <header className={cardClass}>
            <Link href={`${base}/records`} className="text-[20px] font-bold text-brand-text hover:underline">진료기록 목록</Link>
            <h1 className="mt-4 wrap-anywhere text-[40px] leading-[1.4] font-extrabold">{record.title}</h1>
            <p className="mt-2 mb-6 text-[20px] text-mute">{date}</p>
            <Identity record={record} />
        </header>
        {!!record.measurements.length && <section className={cardClass}>
            <h2 className="mb-4 text-xl font-bold">검사 수치</h2>
            <dl className="divide-y divide-line rounded-2xl border border-line">
                {record.measurements.map(({ key, label, value, unit }) => <div key={key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 px-5 py-3.5">
                    <dt className="text-[20px] text-mute">{label}</dt>
                    <dd className="wrap-anywhere font-bold">{value}{unit && <span className="ml-2 text-[20px] font-normal text-mute">{unit}</span>}</dd>
                </div>)}
            </dl>
        </section>}
        {(notes || results) && <section className={`${cardClass} space-y-6`}>
            {notes && <div><h2 className="text-xl font-bold">검진 내용</h2><p className="mt-3 whitespace-pre-wrap wrap-anywhere leading-7">{notes}</p></div>}
            {results && <div className={notes ? "border-t border-line pt-5" : undefined}><h2 className="text-xl font-bold">검사 결과</h2><p className="mt-3 whitespace-pre-wrap wrap-anywhere leading-7">{results}</p></div>}
        </section>}
        {nextVisit && <section className={`${cardClass} flex flex-wrap items-center justify-between gap-5`}>
            <div>
                <h2 className="flex items-center gap-2 text-xl font-bold"><CalendarDays size={19} aria-hidden="true" />다음 진료 일정</h2>
                <p className="mt-3 font-semibold">{nextVisit.title}</p>
                <p className="mt-1 text-[20px] text-mute">{formatDayTitle(nextDate)} · {formatTimeLabel(nextVisit.scheduled_at)}</p>
            </div>
            <Link href={`${base}/calendars?date=${nextDate}`} className={buttonClass}>캘린더에서 보기</Link>
        </section>}
    </article>;
}
