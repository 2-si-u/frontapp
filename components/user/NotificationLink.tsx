"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCalendarNavigationStore } from "@/stores/useCalendarNavigationStore";

export default function NotificationLink({ link, onClick, className, children }: {
    link: string;
    onClick: () => void;
    className: string;
    children: ReactNode;
}) {
    const calendar = link.match(/^(\/pregnancies\/([1-9]\d*)\/calendars)\?date=(\d{4}-\d{2}-\d{2})$/);

    return (
        <Link
            href={calendar ? calendar[1] : link}
            onClick={onClick}
            onNavigate={calendar ? () => useCalendarNavigationStore.getState().request(calendar[2], calendar[3]) : undefined}
            className={className}
        >
            {children}
        </Link>
    );
}
