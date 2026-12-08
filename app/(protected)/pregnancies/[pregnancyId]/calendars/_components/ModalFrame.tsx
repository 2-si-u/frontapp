"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ModalFrameProps {
    label: string;
    // 모달 너비 클래스. 기본은 일정 폼 크기(w-110)입니다.
    widthClass?: string;
    onClose: () => void;
    children: ReactNode;
}

// 화면 위에 뜨는 모달 공통 틀입니다. 배경 클릭·Esc 로 닫히고, 열려 있는 동안 본문 스크롤을 막습니다.
export default function ModalFrame({ label, widthClass = "w-110", onClose, children }: ModalFrameProps) {
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
            previouslyFocused?.focus();
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-ink/40 p-6 font-pretendard"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}>
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                tabIndex={-1}
                className={`max-h-[calc(100dvh-3rem)] ${widthClass} max-w-full overflow-y-auto rounded-3xl border border-line bg-surface p-6 text-ink outline-none sm:p-8`}>
                {children}
            </div>
        </div>
    );
}
