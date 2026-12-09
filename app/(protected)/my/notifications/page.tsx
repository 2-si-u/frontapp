"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyNotifications, NOTIFICATIONS_QUERY_KEY, readMyNotifications } from "@/api/user/my-page.api";
import NotificationLink from "@/components/user/NotificationLink";

export default function NotificationHistory() {
    const [page, setPage] = useState(1);
    const client = useQueryClient();
    const history = useQuery({
        queryKey: [...NOTIFICATIONS_QUERY_KEY, "history", page],
        queryFn: ({ signal }) => getMyNotifications({ page, signal }),
        refetchInterval: 60_000,
        refetchOnWindowFocus: "always",
    });
    const read = useMutation({
        mutationFn: (id: number) => readMyNotifications([id]),
        onSuccess: () => client.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
    });

    return (
        <section className="mx-auto max-w-3xl px-6 py-14 text-[20px] text-ink">
            <Link href="/my" className="text-[20px] font-semibold text-brand-text">마이페이지</Link>
            <h1 className="mt-3 text-[48px] leading-[1.4] font-extrabold tracking-tight">알림 기록</h1>
            {history.isPending && <p role="status" className="mt-6 text-[20px] text-mute">알림을 불러오는 중이에요.</p>}
            {history.isError && <button onClick={() => void history.refetch()} className="mt-6 text-[20px] underline">알림을 불러오지 못했어요. 다시 시도</button>}
            {read.isError && <p role="alert" className="mt-4 text-[20px] text-warning">읽음 상태를 저장하지 못했어요.</p>}
            {history.data?.items.length === 0 && <p className="mt-6 text-[20px] text-mute">알림 기록이 없어요.</p>}
            {!!history.data?.items.length && <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
                {history.data.items.map((item) => {
                    const content = <>
                        <span className="flex flex-wrap items-center gap-2 font-bold">
                            {item.title}
                            {!item.read && <span className="text-[20px] font-semibold text-brand-text">안 읽음</span>}
                        </span>
                        <span className="mt-1 block whitespace-pre-wrap wrap-anywhere text-[20px] text-mute">{item.body}</span>
                        <time dateTime={item.created_at} className="mt-2 block text-[20px] text-mute">
                            {new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}
                        </time>
                    </>;
                    const style = `block w-full px-5 py-4 text-left hover:bg-brand-subtle/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${item.read ? "" : "bg-brand-subtle/30"}`;
                    const onRead = () => { if (!item.read) read.mutate(item.id); };
                    return <li key={item.id}>
                        {item.link ? <NotificationLink link={item.link} onClick={onRead} className={style}>{content}</NotificationLink> :
                            <button type="button" onClick={onRead} disabled={item.read} className={style}>{content}</button>}
                    </li>;
                })}
            </ul>}
            {(page > 1 || history.data?.has_more) && <nav aria-label="알림 기록 페이지" className="mt-5 flex justify-end gap-4 text-[20px]">
                <button disabled={page === 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">이전</button>
                <span>{page}</span>
                <button disabled={!history.data?.has_more} onClick={() => setPage(page + 1)} className="disabled:opacity-40">다음</button>
            </nav>}
        </section>
    );
}
