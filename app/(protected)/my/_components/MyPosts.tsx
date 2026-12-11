"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, EyeOff } from "lucide-react";
import { getMyPosts, type MyPostItem } from "@/api/user/my-page.api";
import { formatFullDate } from "@/lib/format";

const PAGE_SIZE = 5;
const VISIBLE_POSTS = 3; // 목록 박스에 한 번에 보이는 글 수
const CATEGORY: Record<string, string> = {
    PREGNANCY_STORY: "임신 이야기",
    PARENTING_STORY: "육아 이야기",
    NEIGHBORHOOD: "우리 동네",
    HEALTH: "건강·병원",
    LIVELIHOOD: "살림·추천",
};
const date = (value: string | null) => (value ? formatFullDate(value) : "—");
const pager = "rounded-full border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40";

// 마이페이지 "내가 쓴 글". 블라인드된 글은 본인에게만 사유와 함께 보입니다.
export default function MyPosts() {
    const [page, setPage] = useState(1);
    const posts = useQuery({
        queryKey: ["user", "my-posts", page],
        queryFn: () => getMyPosts(page, PAGE_SIZE),
        placeholderData: (previous) => previous,
    });
    const data = posts.data;
    const lastPage = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl font-bold">
                    작성한 글 <span className="text-[20px] text-teal-700">{data?.total ?? 0}</span>
                </h3>
                {!!data?.blocked_count && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-[20px] font-bold text-red-700">
                        <EyeOff className="size-3.5" aria-hidden="true" />
                        블라인드 {data.blocked_count}건
                    </span>
                )}
                <Link href="/community/new" className="ml-auto text-[20px] font-semibold text-teal-700 hover:underline">
                    글쓰기
                </Link>
            </div>

            {posts.isError && <p role="alert" className="rounded-2xl bg-red-50 p-6 text-center text-[20px] font-semibold text-red-700">{posts.error.message}</p>}
            {!posts.isError && !data?.items.length && (
                <div className="grid min-h-36 place-items-center rounded-2xl border border-slate-200 bg-white p-6 text-center text-[20px] font-semibold text-slate-600">
                    {posts.isPending ? "불러오는 중…" : "아직 작성한 글이 없어요."}
                </div>
            )}

            {!!data?.items.length && (
                <ul
                    tabIndex={0}
                    aria-label="내가 작성한 글 목록"
                    className={`max-h-96 divide-y divide-slate-100 overscroll-contain rounded-2xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-primary ${
                        // 4개 이상이면 스크롤바를 항상 보여 줘서 아래로 스크롤해 볼 수 있다는 걸 알린다.
                        data.items.length > VISIBLE_POSTS ? "overflow-y-scroll [scrollbar-color:#94a3b8_#f1f5f9] [scrollbar-width:thin]" : "overflow-y-auto"
                    }`}>
                    {data.items.map((post) => (
                        <li key={post.id}>
                            <PostRow post={post} />
                        </li>
                    ))}
                </ul>
            )}

            {lastPage > 1 && (
                <div className="flex items-center justify-center gap-3 text-[20px] text-slate-600">
                    <button type="button" aria-label="이전 페이지" className={pager} disabled={page <= 1} onClick={() => setPage(page - 1)}>
                        <ChevronLeft className="size-4" />
                    </button>
                    <span>{page} / {lastPage}</span>
                    <button type="button" aria-label="다음 페이지" className={pager} disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            )}
        </div>
    );
}

function PostRow({ post }: { post: MyPostItem }) {
    const blocked = post.status === "BLOCKED";
    const head = (
        <>
            <span className="flex flex-wrap items-center gap-2">
                {blocked ? (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[20px] font-bold text-red-700">블라인드</span>
                ) : (
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[20px] font-bold text-teal-800">게시중</span>
                )}
                <span className="text-[20px] text-slate-500">{CATEGORY[post.category] ?? post.category}</span>
            </span>
            <strong className={`mt-1.5 block truncate ${blocked ? "text-slate-500" : "text-slate-900"}`}>{post.title}</strong>
            <span className="mt-1 block text-[20px] text-slate-500">
                {date(post.created_at)} · 공감 {post.likes} · 댓글 {post.comments} · 조회 {post.views}
            </span>
        </>
    );

    // 블라인드 글은 상세가 열리지 않으므로 링크 없이 사유를 보여줍니다.
    if (blocked) {
        return (
            <div className="bg-red-50/40 px-5 py-4">
                {head}
                <div className="mt-3 rounded-xl border border-red-100 bg-white px-4 py-3 text-[20px]">
                    <p className="font-semibold text-red-700">
                        운영 정책 위반으로 다른 회원에게 보이지 않아요{post.blocked_at ? ` · ${date(post.blocked_at)}` : ""}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-slate-600">사유: {post.blocked_reason || "안내된 사유가 없어요."}</p>
                    <p className="mt-1 text-[20px] text-slate-500">원문은 삭제되지 않았어요. 운영자 재검토로 해제되면 다시 공개되고 알림으로 알려드려요.</p>
                </div>
            </div>
        );
    }

    return (
        <Link href={`/community/${post.id}`} className="block px-5 py-4 hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">
            {head}
        </Link>
    );
}
