"use client";

import { useEffect } from "react";
import { getSafeRedirectPath, LOGIN_REDIRECT_COOKIE, LOGIN_REDIRECT_MAX_AGE } from "@/lib/loginRedirect";

// 로그인 화면의 ?redirect= 값을 보관합니다. 값이 없으면 보관된 값을 지워, 로그인 후 최상위 페이지(/)에 머물게 합니다.
export default function LoginRedirectKeeper() {
    useEffect(() => {
        const path = getSafeRedirectPath(new URLSearchParams(window.location.search).get("redirect"));
        document.cookie = path
            ? `${LOGIN_REDIRECT_COOKIE}=${encodeURIComponent(path)}; path=/; max-age=${LOGIN_REDIRECT_MAX_AGE}; samesite=lax`
            : `${LOGIN_REDIRECT_COOKIE}=; path=/; max-age=0; samesite=lax`;
    }, []);

    return null;
}
