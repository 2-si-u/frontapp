"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

interface BreadcrumbItem {
    label: string;
    href?: string; // 없으면 현재 페이지
}

// 이동 경로를 보여 주는 단일 화면
const PAGE_LABELS: Record<string, string> = {
    "/community": "커뮤니티",
    "/facilities": "인근 의료기관",
    "/pregnancy-guide": "임신·지원 정보",
    "/my": "마이페이지",
};

// 베이비샵 하위 화면. 주문 내역 시안은 베이비샵까지만 표시하므로 여기에 두지 않습니다.
const SHOP_LABELS: Record<string, string> = {
    category: "전체 카테고리",
    like: "좋아요",
    coupon: "쿠폰",
    "customer-service": "고객센터",
    cart: "장바구니",
    "order-form": "주문서 작성",
    "order-complete": "주문 완료",
};

// 산모/보호자 하위 화면
const PREGNANCY_LABELS: Record<string, string> = {
    records: "진료기록 확인",
    symptoms: "증상일지",
    calendars: "캘린더",
    update: "태아 정보 수정",
};

// "홈" 다음에 붙는 항목을 만듭니다. 빈 배열이면 이동 경로를 그리지 않습니다.
function getBreadcrumbItems(pathname: string): BreadcrumbItem[] {
    const label = PAGE_LABELS[pathname];
    if (label) return [{ label }];

    const [section, segment, ...rest] = pathname.split("/").filter(Boolean);

    // 게시글 상세. 작성(/community/new)·수정 화면은 자체 뒤로가기 링크를 씁니다.
    if (section === "community" && segment && segment !== "new" && rest.length === 0) {
        return [{ label: "커뮤니티", href: "/community" }];
    }

    // segment 는 "new" 또는 pregnancyId 입니다.
    if (section === "pregnancies") {
        const label = "산모/보호자";
        if (!segment) return [{ label }];
        if (segment === "new") return [{ label, href: "/pregnancies/new" }, { label: "임신 등록" }];

        const home = `/pregnancies/${segment}`;
        const [menu, detail] = rest;
        const menuLabel = PREGNANCY_LABELS[menu];
        if (!menuLabel) return [{ label }];

        // 상세·작성 화면에서는 메뉴 이름이 목록으로 돌아가는 링크가 됩니다.
        return [{ label, href: home }, { label: menuLabel, href: detail ? `${home}/${menu}` : undefined }];
    }

    if (section === "shop") {
        if (!segment) return [{ label: "베이비샵" }];

        const shop = { label: "베이비샵", href: "/shop" };
        const subLabel = SHOP_LABELS[segment];
        return subLabel ? [shop, { label: subLabel }] : [shop];
    }

    return [];
}

// 헤더 아래에서 모든 화면이 공유하는 이동 경로(홈 > 페이지 이름)입니다.
export default function UserBreadcrumb() {
    const items = getBreadcrumbItems(usePathname());
    if (items.length === 0) return null;

    return (
        // 화면 배경이나 아이콘 줄이 이 높이까지 올라와도 가려지지 않도록 z-10, 클릭을 막지 않도록 w-fit 을 둡니다.
        <nav aria-label="현재 위치" className="relative z-10 flex w-fit items-center gap-2 pt-11 font-pretendard text-base text-mute">
            <Link href="/" className="hover:text-ink">홈</Link>
            {items.map(({ label, href }) => (
                <Fragment key={label}>
                    {/* 화살표 이미지를 마스크로 써서 글자색(회색)으로 칠합니다. */}
                    <span aria-hidden="true" className="size-4 bg-current mask-[url(/assets/images/icons/breadcrumb_arrow.png)] mask-contain mask-center mask-no-repeat" />
                    {href
                        ? <Link href={href} className="hover:text-ink">{label}</Link>
                        : <span aria-current="page">{label}</span>}
                </Fragment>
            ))}
        </nav>
    );
}
