"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { myPageRequest, type MyDashboardData } from "@/api/user/my-page.api";
import useAuthStore from "@/stores/useAuthStore";

const MAX_COMMENT_LENGTH = 1000;

interface CommunityCommentFormProps {
    // false 를 돌려주면 저장에 실패한 것이므로 입력한 글을 남깁니다.
    onSubmit: (content: string) => Promise<boolean>;
}

export default function CommunityCommentForm({ onSubmit }: CommunityCommentFormProps) {
    const [draft, setDraft] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const trimmed = draft.trim();
    const [failedImageUrl, setFailedImageUrl] = useState<string>();
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    // 마이페이지와 같은 캐시를 써서 프로필 사진을 바꾸면 여기에도 반영됩니다.
    const { data } = useQuery({
        queryKey: ["my-dashboard"],
        queryFn: ({ signal }) => myPageRequest<MyDashboardData>("/users/me/dashboard", { signal }),
        enabled: isAuthenticated,
        retry: false,
    });
    const imageUrl = isAuthenticated ? data?.user_profile_image_url : null;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!trimmed || isSubmitting) return;
        setIsSubmitting(true);
        if (await onSubmit(trimmed)) setDraft("");
        setIsSubmitting(false);
    };

    return (
        <form onSubmit={handleSubmit} className="mt-3 flex h-[60px] items-center gap-3 rounded-feed-lg border border-line pr-2.5 pl-3.5">
            <span aria-hidden="true" className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-placeholder text-[20px]">
                {imageUrl && imageUrl !== failedImageUrl
                    ? <Image src={imageUrl} alt="" fill sizes="36px" unoptimized className="object-cover" onError={() => setFailedImageUrl(imageUrl)} />
                    : "🌱"}
            </span>
            <label htmlFor="community-comment" className="sr-only">응원의 댓글 작성</label>
            <input
                id="community-comment"
                type="text"
                value={draft}
                maxLength={MAX_COMMENT_LENGTH}
                readOnly={isSubmitting}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="응원의 댓글을 남겨보세요"
                className="h-10 min-w-0 flex-1 bg-transparent text-[20px] text-ink placeholder:text-mute-light focus-visible:outline-2 focus-visible:outline-brand-text"
            />
            <button
                type="submit"
                disabled={!trimmed || isSubmitting}
                aria-label="댓글 등록"
                className="flex size-10 shrink-0 items-center justify-center rounded-feed-md bg-primary text-white hover:bg-brand-hover disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text"
            >
                <Send aria-hidden="true" className="size-4" />
            </button>
        </form>
    );
}
