import Image from "next/image";
import type { ReactNode } from "react";

export const PHONE_SCREEN_WIDTH = 300; // 폰 화면 폭(px). 캡처 원본(360px)을 이 폭에 맞춰 줄여 보여 줍니다.

const CAPTURE_WIDTH = 360; // 화면 캡처 원본의 폭

// 캡처 원본 기준 길이를 폰 화면 폭에 맞춘 표시 길이로 바꿉니다.
export const toScreenSize = (captureSize: number) => (captureSize * PHONE_SCREEN_WIDTH) / CAPTURE_WIDTH;

interface PhoneFrameProps {
    src: string;
    alt: string;
    captureHeight: number;
    className?: string; // 위치와 높이를 지정합니다.
    children?: ReactNode; // 화면 위에 겹칠 요소(하단 메뉴바 등)
}

// 휴대폰 테두리 안에 긴 화면 캡처의 첫 화면만 보여 줍니다.
export default function PhoneFrame({ src, alt, captureHeight, className = "", children }: PhoneFrameProps) {
    return (
        <div className={`rounded-[40px] bg-white p-2 shadow-[0_24px_60px_rgba(20,60,50,0.16)] ring-1 ring-black/5 ${className}`}>
            <div className="relative h-full overflow-hidden rounded-[32px]" style={{ width: PHONE_SCREEN_WIDTH }}>
                <Image src={src} alt={alt} width={PHONE_SCREEN_WIDTH} height={Math.round(toScreenSize(captureHeight))} unoptimized draggable={false} />
                {children}
            </div>
        </div>
    );
}
