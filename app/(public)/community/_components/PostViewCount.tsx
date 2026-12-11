"use client";

import { useEffect, useState } from "react";
import { addPostView } from "@/api/community/postInteraction.api";

// 화면을 이 시간 이상 보고 있어야 조회로 셉니다. 바로 나가거나 새로고침만 반복하는 경우를 거릅니다.
const VIEW_DELAY_MS = 5_000;

interface PostViewCountProps {
    postId: string;
    initialCount: number;
}

// 상세 화면에 일정 시간 머물면 조회를 기록하고, 서버가 돌려준 최신 조회수를 보여 줍니다.
// 같은 사람의 중복 조회, 작성자 본인, 봇은 서버가 걸러 냅니다.
export default function PostViewCount({ postId, initialCount }: PostViewCountProps) {
    const [count, setCount] = useState(initialCount);

    useEffect(() => {
        let cancelled = false;
        // 시간이 되기 전에 나가거나(개발 모드의 재실행 포함) 글이 바뀌면 타이머를 취소합니다.
        const timer = window.setTimeout(() => {
            addPostView(postId)
                .then((result) => {
                    if (!cancelled) setCount(result.viewCount);
                })
                // 조회수 반영에 실패해도 화면은 그대로 보여 줍니다.
                .catch(() => undefined);
        }, VIEW_DELAY_MS);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [postId]);

    return <>{count}</>;
}
