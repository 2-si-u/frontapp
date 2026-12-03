"use client";

import { useQuery } from "@tanstack/react-query";
import { getMainPageApi } from "@/api/main/main.api";
import useAuthStore from "@/stores/useAuthStore";
import type { MainStatus } from "@/types/main/main.type";
import AppDownloadSection from "./AppDownloadSection";
import HeroSection from "./HeroSection";
import JourneySection from "./JourneySection";
import PopularPostSection from "./PopularPostSection";
import ScheduleSection from "./ScheduleSection";
import ShopSection from "./ShopSection";

// 메인 페이지의 데이터를 한 번만 불러와 각 영역에 나눠 줍니다.
export default function MainContainer() {
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    // 로그인·로그아웃이 일어나면 키가 바뀌어 다시 조회합니다.
    const { data, isError, refetch } = useQuery({
        queryKey: ["main-page", sessionVersion, userId],
        queryFn: ({ signal }) => getMainPageApi(signal),
        staleTime: 0,
        retry: false,
    });

    const status: MainStatus = data
        ? !data.is_logged_in ? "guest" : data.journey ? "ready" : "empty"
        : isError ? "error" : "loading";
    const journey = data?.journey ?? null;
    const handleRetry = () => void refetch();

    return (
        // data-full-bleed: UserPageLayout 이 이 화면만 본문 폭을 화면 전체로 넓힙니다.
        <div data-full-bleed className="bg-surface">
            <HeroSection startHref={journey ? `/pregnancies/${journey.pregnancy_id}` : "/pregnancies/new"} />
            <JourneySection status={status} journey={journey} onRetry={handleRetry} />
            <ScheduleSection status={status} journey={journey} monthSchedule={data?.month_schedule ?? null} />
            <PopularPostSection posts={data?.popular_posts} isError={!data && isError} onRetry={handleRetry} />
            <ShopSection />
            <AppDownloadSection />
        </div>
    );
}
