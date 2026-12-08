"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ClipboardList, MapPin } from "lucide-react";
import { getPrenatalRecords } from "@/api/pregnancies/prenatal-record.api";
import useGuardianView from "@/hooks/pregnancy/useGuardianView";
import RecordDetails, { cardClass, RecordNotice } from "./RecordDetails";

export default function RecordList({ pregnancyId }: { pregnancyId: string }) {
    const { readOnly } = useGuardianView();
    const [page, setPage] = useState(1);
    const [selectedId, select] = useState<number>();
    const query = useQuery({
        queryKey: ["maternal-prenatal-records", pregnancyId, "list", page],
        queryFn: ({ signal }) => getPrenatalRecords(pregnancyId, page, signal),
        retry: false,
        refetchOnMount: "always",
    });
    const items = query.data?.items ?? [];
    const selected = items.find((item) => item.id === selectedId) ?? items[0];

    return <div className="grid items-start gap-6 text-[20px] text-ink md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className={cardClass} aria-labelledby="record-list-title">
            <h1 id="record-list-title" className="text-[40px] leading-[1.4] font-extrabold">{readOnly ? "진료 내역" : "나의 진료 내역"}</h1>
            <p className="mt-2 text-[20px] text-mute">의료진이 등록한 진료기록을 확인할 수 있어요.</p>
            {query.isPending && <p role="status" className="mt-8 text-[20px] text-mute">진료기록을 불러오는 중이에요.</p>}
            {query.isError && <div role="alert" className="mt-8"><p>{query.error.message}</p><button onClick={() => void query.refetch()} className="mt-3 font-bold text-brand-text underline">다시 시도</button></div>}
            {query.isSuccess && !items.length && <div className="grid min-h-80 content-center justify-items-center gap-4 text-center">
                <span className="grid size-20 place-items-center rounded-full bg-brand-subtle text-brand-text"><ClipboardList size={38} aria-hidden="true" /></span>
                <p className="font-bold">아직 등록된 진료 내역이 없어요</p>
                <Link href="/facilities" className="rounded-full bg-brand px-6 py-3 text-[20px] font-bold text-white hover:bg-brand-hover">주변 의료기관 찾기</Link>
            </div>}
            {!!items.length && <ul className="mt-8 grid gap-3">
                {items.map((item) => <li key={item.id}>
                    <button type="button" aria-pressed={selected?.id === item.id} onClick={() => select(item.id)}
                        className="group flex w-full items-center gap-5 rounded-2xl border border-line px-5 py-4 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand aria-pressed:border-brand aria-pressed:bg-brand-subtle">
                        <time dateTime={item.visit_date} className="w-28 shrink-0 border-r border-line pr-4 tabular-nums">
                            <span className="block text-xl font-extrabold group-aria-pressed:text-brand-text">{`${item.visit_date.slice(5, 7)}월 ${item.visit_date.slice(8, 10)}일`}</span>
                            <span className="mt-1 block text-[20px] text-mute">{item.visit_date.slice(0, 4)}</span>
                        </time>
                        <span className="min-w-0 flex-1">
                            {item.hospital_name && <span className="mb-1 flex items-center gap-1 text-[20px] text-mute"><MapPin className="shrink-0" size={13} aria-hidden="true" />{item.hospital_name}</span>}
                            <span className="block wrap-anywhere font-bold">{item.title}</span>
                        </span>
                        <ChevronRight className="shrink-0 text-brand-text" size={17} aria-hidden="true" />
                    </button>
                </li>)}
            </ul>}
            {(page > 1 || query.data?.has_more) && <nav aria-label="진료기록 페이지" className="mt-5 flex items-center justify-center gap-4 text-[20px]">
                <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full border border-line px-4 py-2 disabled:opacity-40">이전</button>
                <span aria-current="page">{page}</span>
                <button type="button" disabled={!query.data?.has_more} onClick={() => setPage(page + 1)} className="rounded-full border border-line px-4 py-2 disabled:opacity-40">다음</button>
            </nav>}
        </section>
        <aside className={cardClass} aria-labelledby="record-preview-title">
            <h2 id="record-preview-title" className="mb-6 border-b border-line pb-4 text-[26px] font-bold">진료 상세</h2>
            {selected ? <RecordDetails pregnancyId={pregnancyId} id={selected.id} preview /> :
                <RecordNotice>선택할 수 있는 진료기록이 없어요.</RecordNotice>}
        </aside>
    </div>;
}
