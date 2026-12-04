"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

interface LoginRequiredDialogProps {
    redirectPath: string; // 로그인 후 돌아갈 경로
    onClose: () => void;
}

// 비로그인 방문자가 회원 전용 항목을 눌렀을 때 띄우는 로그인 안내 창
export default function LoginRequiredDialog({ redirectPath, onClose }: LoginRequiredDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (!dialogRef.current?.open) dialogRef.current?.showModal();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="login-required-title"
            onClose={onClose}
            onClick={(event) => {
                // 바깥(어두운 배경)을 누르면 닫습니다.
                if (event.target === event.currentTarget) onClose();
            }}
            className="m-auto w-[420px] rounded-[20px] bg-surface p-0 text-center text-ink backdrop:bg-black/40">
            <div className="px-8 py-9">
                <h2 id="login-required-title" className="text-h5 font-extrabold">로그인이 필요해요</h2>
                <p className="mt-3 text-base break-keep text-mute">로그인하면 이 기능을 이용할 수 있어요.</p>
                <div className="mt-7 flex justify-center gap-3">
                    <button type="button" onClick={onClose} className="h-11 rounded-pill border border-line px-7 text-base font-bold text-mute focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">닫기</button>
                    <Link href={`/login?redirect=${encodeURIComponent(redirectPath)}`} onClick={onClose} className="inline-flex h-11 items-center rounded-pill bg-primary px-7 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">로그인</Link>
                </div>
            </div>
        </dialog>
    );
}
