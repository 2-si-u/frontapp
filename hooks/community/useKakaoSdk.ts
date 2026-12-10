"use client";

import { useCallback, useEffect, useState } from "react";
import type { KakaoSdkStatus } from "@/types/community/kakaoSdk.type";

const LOAD_TIMEOUT_MS = 15_000;

// next/script 의 onReady·onError 에 연결합니다. status 가 ready 면 window.kakao.maps 를 바로 쓸 수 있습니다.
export default function useKakaoSdk(enabled: boolean) {
    const [status, setStatus] = useState<KakaoSdkStatus>("loading");

    useEffect(() => {
        if (!enabled || status !== "loading") return;
        const timer = window.setTimeout(() => setStatus("failed"), LOAD_TIMEOUT_MS);
        return () => window.clearTimeout(timer);
    }, [enabled, status]);

    const handleReady = useCallback(() => {
        if (!window.kakao?.maps) {
            setStatus("failed");
            return;
        }
        window.kakao.maps.load(() => setStatus("ready"));
    }, []);

    // 같은 스크립트를 쓰는 컴포넌트가 한꺼번에 여러 개 뜨면 next/script 가 일부에는 onReady 를 부르지 않아 직접 확인합니다.
    useEffect(() => {
        if (!enabled || status !== "loading") return;
        const poll = window.setInterval(() => {
            if (window.kakao?.maps) handleReady();
        }, 200);
        return () => window.clearInterval(poll);
    }, [enabled, status, handleReady]);

    const handleError = useCallback(() => setStatus("failed"), []);

    return { status, handleReady, handleError };
}
