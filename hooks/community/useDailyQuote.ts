import { useSyncExternalStore } from "react";
import { getDailyQuote, getMsUntilNextQuote } from "@/lib/community/dailyQuote";

// 화면을 켜 둔 채 초기화 시각이 지나도 문구가 바뀌도록 타이머를 겁니다.
function subscribe(onChange: () => void) {
    let timer: number;
    const schedule = () => {
        timer = window.setTimeout(() => {
            onChange();
            schedule();
        }, getMsUntilNextQuote(Date.now()));
    };
    schedule();

    // 절전이나 백그라운드 탭에서는 타이머가 늦을 수 있어, 화면으로 돌아오면 다시 확인합니다.
    document.addEventListener("visibilitychange", onChange);
    return () => {
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", onChange);
    };
}

// 현재 시각에 의존하는 값이라 서버 렌더링 중에는 계산하지 않고 빈 문자열을 돌려줍니다.
export default function useDailyQuote() {
    return useSyncExternalStore(subscribe, () => getDailyQuote(Date.now()), () => "");
}
