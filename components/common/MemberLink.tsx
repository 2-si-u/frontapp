import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

type MemberLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onClick"> & {
    href: string;
    onRequireLogin?: (path: string) => void; // 비로그인일 때만 전달합니다.
};

// 회원 전용 바로가기. 비로그인 상태에서 누르면 이동하지 않고 로그인 안내를 띄웁니다.
export default function MemberLink({ href, onRequireLogin, ...props }: MemberLinkProps) {
    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        // 새 탭으로 열기(Ctrl·Shift 클릭)는 그대로 두면 로그인 화면이 열립니다.
        if (!onRequireLogin || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        onRequireLogin(href);
    };

    return <Link {...props} href={onRequireLogin ? `/login?redirect=${encodeURIComponent(href)}` : href} onClick={handleClick} />;
}
