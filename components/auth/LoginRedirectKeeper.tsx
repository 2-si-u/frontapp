"use client";

import { useEffect } from "react";
import { DEFAULT_LOGIN_REDIRECT_PATH, getSafeRedirectPath, LOGIN_REDIRECT_COOKIE, LOGIN_REDIRECT_MAX_AGE } from "@/lib/loginRedirect";

// 로그인 화면의 ?redirect= 값을 보관합니다. 값이 없으면 기본 경로(/pregnancies)를 보관합니다.
export default function LoginRedirectKeeper() {
    useEffect(() => {
        const path = getSafeRedirectPath(new URLSearchParams(window.location.search).get("redirect")) ?? DEFAULT_LOGIN_REDIRECT_PATH;
        document.cookie = `${LOGIN_REDIRECT_COOKIE}=${encodeURIComponent(path)}; path=/; max-age=${LOGIN_REDIRECT_MAX_AGE}; samesite=lax`;
    }, []);

    return null;
}
