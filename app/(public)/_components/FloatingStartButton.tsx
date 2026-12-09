import Image from "next/image";
import Link from "next/link";

interface FloatingStartButtonProps {
    href: string;
    isLoggedIn: boolean;
}

// "지금 시작해요!" 바로가기. 스크롤해도 화면 오른쪽 아래 같은 자리에 머뭅니다. (헤더 z-50 아래)
export default function FloatingStartButton({ href, isLoggedIn }: FloatingStartButtonProps) {
    return (
        <Link
            href={href}
            className="group fixed right-[max(8px,calc(50%-853px))] bottom-10 z-40 flex w-[150px] flex-col items-end rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <Image src="/assets/images/main/floating-baby.png" alt="" width={150} height={111} unoptimized />
            {/* 마우스를 올리면 원래 하트 위에 작은 하트가 하나 더 나타납니다. */}
            <Image src="/assets/images/main/floating-heart.png" alt="" width={25} height={24} unoptimized className="pointer-events-none absolute top-[10px] left-[17px] scale-50 opacity-0 transition-[opacity,scale] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:transition-none" />
            <span className="relative -mt-0.5 flex h-[39px] w-31 items-center justify-center rounded-pill bg-sub-2 text-[15px] font-bold text-white">{isLoggedIn ? "오늘도 함께해요!" : "지금 시작해요!"}</span>
        </Link>
    );
}
