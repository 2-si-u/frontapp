"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pregnancyNavigation = [
    { id: "home", label: "홈", href: "/pregnancies" },
    { id: "records", label: "진료기록 확인", href: "/pregnancies/records" },
    { id: "symptoms", label: "증상일지", href: "/pregnancies/symptoms" },
    { id: "calendars", label: "캘린더", href: "/pregnancies/calendars" },
];

// pregnancies 하위 페이지만 공유하는 서브 헤더(탭 메뉴)입니다.
export default function PregnancyHeader() {
    const pathname = usePathname();

    return (
        <header className="font-pretendard">
            <nav aria-label="임신 관리 메뉴" className="py-4">
                <ul className="m-0 flex list-none items-center gap-2 p-0">
                    {pregnancyNavigation.map(({ id, label, href }) => {
                        // 홈은 정확히 일치할 때만, 나머지는 하위 경로까지 활성 처리합니다.
                        const isActive = id === "home" ? pathname === href : pathname.startsWith(href);

                        return (
                            <li key={id}>
                                <Link
                                    href={href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`inline-flex min-h-9 items-center rounded-full border px-4 text-sm leading-5 font-medium whitespace-nowrap no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
                                        isActive
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-line bg-surface text-nav hover:border-primary hover:text-primary"
                                    }`}>
                                    {label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </header>
    );
}
