"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// 화면을 벗어나도 입력값이 보존되므로(Activity), 등록·취소한 작성 화면은 다음에 빈 양식으로 다시 시작한다.
export default function useWriteSession() {
    const router = useRouter();
    const [version, setVersion] = useState(0);
    const finished = useRef(false);

    useEffect(() => () => {
        if (!finished.current) return;
        finished.current = false;
        setVersion((v) => v + 1);
    }, []);

    return {
        version,
        cancel: () => {
            finished.current = true;
            if (window.history.length > 1) router.back();
            else router.push("/shop");
        },
        done: (href: string) => {
            finished.current = true;
            router.push(href);
        },
    };
}

export const today = () => {
    const d = new Date();
    return `${d.getFullYear()}년 ${String(d.getMonth() + 1).padStart(2, "0")}월 ${String(d.getDate()).padStart(2, "0")}일`;
};
