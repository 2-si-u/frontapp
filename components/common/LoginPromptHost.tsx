"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import useLoginPromptStore from "@/stores/useLoginPromptStore";
import LoginRequiredDialog from "./LoginRequiredDialog";

// 어느 화면에서든 로그인 안내를 한 곳에서 띄웁니다.
export default function LoginPromptHost() {
    const redirectPath = useLoginPromptStore((state) => state.redirectPath);
    const close = useLoginPromptStore((state) => state.close);
    const pathname = usePathname();

    // 뒤로 가기 등으로 화면이 바뀌면 열려 있던 안내를 닫습니다.
    useEffect(() => close, [pathname, close]);

    return redirectPath ? <LoginRequiredDialog redirectPath={redirectPath} onClose={close} /> : null;
}
