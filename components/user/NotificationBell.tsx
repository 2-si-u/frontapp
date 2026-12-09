"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CalendarDays, ClipboardList, EyeOff, PencilLine, RotateCcw, Stethoscope, UserCheck, UserPlus } from "lucide-react";
import { getMyNotifications, NOTIFICATIONS_QUERY_KEY, readMyNotifications, type UserNotificationItem } from "@/api/user/my-page.api";
import useAuthStore from "@/stores/useAuthStore";
import NotificationLink from "./NotificationLink";
import { formatFullDate } from "@/lib/format";

const QUERY_KEY = [...NOTIFICATIONS_QUERY_KEY, "unread"];

const ICON: Record<string, { icon: typeof Bell; className: string }> = {
    POST_BLOCKED: { icon: EyeOff, className: "bg-red-50 text-red-600" },
    POST_EDIT_REQUESTED: { icon: PencilLine, className: "bg-amber-50 text-amber-700" },
    POST_UNBLOCKED: { icon: RotateCcw, className: "bg-brand-subtle text-primary" },
    APPOINTMENT_CREATED: { icon: CalendarDays, className: "bg-brand-subtle text-brand-text" },
    GUARDIAN_REQUESTED: { icon: UserPlus, className: "bg-brand-subtle text-brand-text" },
    GUARDIAN_APPROVED: { icon: UserCheck, className: "bg-brand-subtle text-brand-text" },
    CLINICIAN_CONNECTED: { icon: Stethoscope, className: "bg-brand-subtle text-brand-text" },
    PRENATAL_RECORD_CREATED: { icon: ClipboardList, className: "bg-brand-subtle text-brand-text" },
};

function timeAgo(iso: string) {
    const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (minutes < 1) return "방금";
    if (minutes < 60) return `${minutes}분 전`;
    if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
    if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / 1440)}일 전`;
    return formatFullDate(new Date(iso).toLocaleDateString("sv-SE"));
}

// 헤더에는 읽지 않은 알림을 표시합니다.
export default function NotificationBell() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const panelId = useId();

    const notifications = useQuery({
        queryKey: QUERY_KEY,
        queryFn: ({ signal }) => getMyNotifications({ unreadOnly: true, signal }),
        enabled: isAuthenticated,
        refetchInterval: 60_000,
        refetchOnWindowFocus: "always",
        retry: false,
    });

    const markRead = useMutation({
        mutationFn: (ids?: number[]) => readMyNotifications(ids),
        onSuccess: (_result, ids) => {
            queryClient.setQueryData<Awaited<ReturnType<typeof getMyNotifications>>>(QUERY_KEY, (current) => current && ({
                ...current,
                unread_count: ids ? Math.max(0, current.unread_count - _result.updated) : 0,
                items: ids ? current.items.filter((item) => !ids.includes(item.id)) : [],
            }));
            return queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
        },
    });

    useEffect(() => {
        if (!isOpen) return;
        const handlePointerDown = (event: PointerEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };
        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    if (!isAuthenticated) return null;

    const unread = notifications.data?.unread_count ?? 0;
    const items = notifications.data?.items ?? [];

    const open = (item: UserNotificationItem) => {
        if (!item.read) markRead.mutate([item.id]);
        if (item.link) setIsOpen(false);
    };

    return (
        <div ref={containerRef} className="relative font-pretendard">
            <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-label={unread ? `알림 ${unread}개 안 읽음` : "알림"}
                onClick={() => {
                    if (!isOpen) void notifications.refetch();
                    setIsOpen(!isOpen);
                }}
                className="relative flex size-11 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-brand-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
                <Bell className="size-5" aria-hidden="true" />
                {unread > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] leading-none font-bold text-white">
                        {unread > 99 ? "99+" : unread}
                    </span>
                )}
            </button>
            {isOpen && (
                <div
                    id={panelId}
                    className="absolute top-full right-0 z-50 mt-2 w-90 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg">
                    <div className="flex items-center border-b border-slate-100 px-4 py-3">
                        <p className="text-sm font-bold text-slate-800">알림</p>
                        {unread > 0 && (
                            <button
                                type="button"
                                disabled={markRead.isPending}
                                onClick={() => markRead.mutate(undefined)}
                                className="ml-auto rounded-md text-xs text-slate-500 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50">
                                모두 읽음
                            </button>
                        )}
                    </div>
                    <ul className="max-h-105 overflow-y-auto">
                        {markRead.isError && <li role="alert" className="px-4 py-3 text-sm text-warning">읽음 상태를 저장하지 못했어요. 다시 시도해 주세요.</li>}
                        {notifications.isError && (
                            <li className="px-4 py-8 text-center text-sm text-slate-500">알림을 불러오지 못했어요.</li>
                        )}
                        {!notifications.isError && items.length === 0 && (
                            <li className="px-4 py-8 text-center text-sm text-slate-500">
                                {notifications.isPending ? "불러오는 중…" : "새 알림이 없어요."}
                            </li>
                        )}
                        {items.map((item) => {
                            const meta = ICON[item.type] ?? { icon: Bell, className: "bg-slate-100 text-slate-600" };
                            const Icon = meta.icon;
                            const content = (
                                <>
                                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${meta.className}`}>
                                        <Icon className="size-4" aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center gap-1.5">
                                            <span className="truncate text-sm font-semibold text-slate-800">{item.title}</span>
                                            {!item.read && <span className="size-1.5 shrink-0 rounded-full bg-red-500" aria-label="안 읽음" />}
                                        </span>
                                        <span className="mt-1 block text-xs leading-5 whitespace-pre-line text-slate-600">{item.body}</span>
                                        <span className="mt-1 block text-[11px] text-slate-400">{timeAgo(item.created_at)}</span>
                                    </span>
                                </>
                            );
                            const rowClass = `flex w-full gap-3 border-b border-slate-50 px-4 py-3 text-left last:border-b-0 hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${item.read ? "" : "bg-brand-subtle/40"}`;
                            return (
                                <li key={item.id}>
                                    {item.link ? (
                                        <NotificationLink link={item.link} onClick={() => open(item)} className={rowClass}>
                                            {content}
                                        </NotificationLink>
                                    ) : (
                                        <button type="button" onClick={() => open(item)} className={rowClass}>
                                            {content}
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                    <Link href="/my/notifications" onClick={() => setIsOpen(false)}
                        className="block border-t border-slate-100 px-4 py-3 text-center text-sm font-semibold text-brand-text hover:bg-brand-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">
                        알림 기록 보기
                    </Link>
                </div>
            )}
        </div>
    );
}
