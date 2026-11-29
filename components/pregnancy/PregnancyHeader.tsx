"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { CalendarDays, FileText, Heart, House } from "lucide-react";

// NoInfoPregnancyHeader와 버튼 크기(높이 52px, 좌우 패딩, 아이콘, 간격)를 동일하게 유지합니다.
const pillBase =
    "inline-flex h-13 items-center gap-1.5 rounded-full px-5.5 text-base leading-6 font-medium whitespace-nowrap no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

const pregnancyNavigation = [
    { id: "home", label: "홈", path: "", Icon: House },
    { id: "records", label: "진료기록 확인", path: "/records", Icon: FileText },
    { id: "symptoms", label: "증상일지", path: "/symptoms", Icon: Heart },
    { id: "calendars", label: "캘린더", path: "/calendars", Icon: CalendarDays },
];

// pregnancies/[pregnancyId] 하위 페이지만 공유하는 서브 헤더(탭 메뉴)입니다.
export default function PregnancyHeader() {
    const pathname = usePathname();
    const { pregnancyId } = useParams<{ pregnancyId: string }>();

    return (
        <header className="font-pretendard">
            <nav aria-label="임신 관리 메뉴" className={pathname === `/pregnancies/${pregnancyId}` ? "pt-13 pb-12.5" : "py-4"}>
                <ul className="m-0 flex list-none items-center gap-5.5 p-0">
                    {pregnancyNavigation.map(({ id, label, path, Icon }) => {
                        const href = `/pregnancies/${pregnancyId}${path}`;
                        // 홈은 정확히 일치할 때만, 나머지는 하위 경로까지 활성 처리합니다.
                        const isActive = id === "home" ? pathname === href : pathname.startsWith(href);

                        return (
                            <li key={id}>
                                <Link
                                    href={href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`${pillBase} ${
                                        isActive
                                            ? "bg-primary font-semibold text-primary-foreground"
                                            : "bg-white text-[#7A8194] shadow-[0_6px_18px_rgb(0_0_0/0.06)] hover:text-primary"
                                    }`}>
                                    <Icon size={23} aria-hidden="true" />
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
