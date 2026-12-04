import Image from "next/image";
import Link from "next/link";

interface FloatingStartButtonProps {
    href: string;
}

// "지금 시작해요!" 바로가기. 스크롤해도 화면 오른쪽 아래 같은 자리에 머뭅니다. (헤더 z-50 아래)
export default function FloatingStartButton({ href }: FloatingStartButtonProps) {
    return (
        <Link
            href={href}
            className="group fixed right-[max(8px,calc(50%-853px))] bottom-10 z-40 flex w-[150px] flex-col items-end rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <Image src="/assets/images/main/floating-baby.png" alt="" width={150} height={111} unoptimized className="transition-transform group-hover:-translate-y-1 motion-reduce:transition-none" />
            <span className="relative -mt-0.5 flex h-[39px] w-31 items-center justify-center rounded-pill bg-sub-2 text-[15px] font-bold text-white">지금 시작해요!</span>
        </Link>
    );
}
