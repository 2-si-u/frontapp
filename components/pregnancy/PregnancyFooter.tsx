"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

// pregnancies 하위 페이지만 공유하는 푸터(고객센터 배너)입니다. 링크는 아직 연결하지 않았습니다.
export default function PregnancyFooter() {
    const pathname = usePathname();
    const { pregnancyId } = useParams<{ pregnancyId: string }>();
    return (
        <footer className={`${pathname === `/pregnancies/${pregnancyId}` ? "py-23" : "py-12"} font-pretendard`}>
            {/* TODO: 고객센터 링크 확정 후 href 교체 */}
            <Link
                href="#"
                aria-label="NESTEP 고객센터 바로가기"
                className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <Image
                    src="/assets/images/banner/nestep_help_banner.png"
                    alt="NESTEP 고객센터 베너"
                    width={1320}
                    height={242}
                    sizes="1320px"
                    className="h-auto w-full"
                />
            </Link>
        </footer>
    );
}
