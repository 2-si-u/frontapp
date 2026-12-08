"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCalendarNavigationStore } from "@/stores/useCalendarNavigationStore";

export default function NotificationLink({ link, onClick, className, children }: {
    link: string;
    onClick: () => void;
    className: string;
    children: ReactNode;
}) {
    const client = useQueryClient();
    const calendar = link.match(/^(\/pregnancies\/([1-9]\d*)\/calendars)\?date=(\d{4}-\d{2}-\d{2})$/);

    function prepareDestination() {
        if (calendar) {
            useCalendarNavigationStore.getState().request(calendar[2], calendar[3]);
        } else if (link === "/my#guardian-requests" || link === "/my#linked-mothers") {
            void client.invalidateQueries({ queryKey: ["my-dashboard"] });
        } else if (link === "/my#care-team") {
            void client.invalidateQueries({ queryKey: ["my-dashboard"] });
            void client.invalidateQueries({ queryKey: ["my-care-context"] });
        } else {
            const record = link.match(/^\/pregnancies\/([1-9]\d*)\/records\/[1-9]\d*$/);
            if (record) void client.invalidateQueries({ queryKey: ["maternal-prenatal-records", record[1]] });
        }
    }

    return (
        <Link
            href={calendar ? calendar[1] : link}
            onClick={onClick}
            onNavigate={prepareDestination}
            className={className}
        >
            {children}
        </Link>
    );
}
