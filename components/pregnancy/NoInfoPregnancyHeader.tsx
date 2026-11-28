import Link from "next/link";
import { CalendarDays, FileText, Heart, House } from "lucide-react";

const pillBase =
    "inline-flex h-11.5 items-center gap-1.5 rounded-full px-5 text-base leading-6 font-medium whitespace-nowrap no-underline";

const disabledItems = [
    { id: "records", label: "진료기록 확인", Icon: FileText },
    { id: "symptoms", label: "증상일지", Icon: Heart },
    { id: "calendars", label: "캘린더", Icon: CalendarDays },
];

// 임신 정보가 없을 때 쓰는 서브 헤더입니다. 홈만 이동 가능하고 나머지 탭은 디자인만 보여줍니다.
export default function NoInfoPregnancyHeader() {
    return (
        <header className="font-pretendard">
            <nav aria-label="임신 관리 메뉴" className="py-4">
                <ul className="m-0 flex list-none items-center gap-5 p-0">
                    <li>
                        <Link
                            href="/pregnancies"
                            aria-current="page"
                            className={`${pillBase} bg-primary font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary`}>
                            <House size={20} aria-hidden="true" />
                            홈
                        </Link>
                    </li>
                    {disabledItems.map(({ id, label, Icon }) => (
                        <li key={id}>
                            <span
                                aria-disabled="true"
                                className={`${pillBase} cursor-not-allowed bg-surface-alt text-mute-light shadow-[0_6px_18px_rgb(0_0_0/0.06)] select-none`}>
                                <Icon size={20} aria-hidden="true" />
                                {label}
                            </span>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}
