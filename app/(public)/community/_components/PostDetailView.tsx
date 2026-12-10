import Link from "next/link";
import { Eye, MessageCircle } from "lucide-react";
import { parsePostContent } from "@/lib/community/postContent";
import type { PostMediaKind } from "@/types/community/postContent.type";
import type { CommunityPostDetail } from "@/types/community/community.type";
import CommunityCommentSection from "./CommunityCommentSection";
import CommunityLikeButton from "./CommunityLikeButton";
import PostAttachments from "./PostAttachments";
import PostCommentCount from "./PostCommentCount";
import { PostPhoto, PostVideo } from "./PostMedia";
import PostOwnerActions from "./PostOwnerActions";
import PostPlaceCard from "./PostPlaceCard";
import PostReportButton from "./PostReportButton";
import PostViewCount from "./PostViewCount";
import RelativeTime from "./RelativeTime";
import AuthorAvatar from "./AuthorAvatar";

interface PostDetailViewProps {
    post: CommunityPostDetail;
}

// 게시글 상세 화면입니다.
export default function PostDetailView({ post }: PostDetailViewProps) {
    const photos = post.attachments?.photos ?? [];
    const videos = post.attachments?.videos ?? [];
    const places = post.attachments?.places ?? [];
    const blocks = parsePostContent(post.contents.join("\n"), { photo: photos.length, video: videos.length, place: places.length });
    // 본문에 자리가 없는 첨부(위치를 지정하기 전에 쓴 글)는 본문 위에 보여 줍니다.
    const isPlaced = (kind: PostMediaKind, index: number) =>
        blocks.some((block) => block.type === "media" && block.kind === kind && block.index === index);

    return (
        // 페이지 배경은 화면 폭 전체와 위쪽 이동 경로(64px)까지 깔리도록 가상 요소로 그립니다.
        <div className="relative isolate pt-8 pb-[76px] font-pretendard text-ink before:absolute before:-top-16 before:bottom-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-surface-alt">
            <div className="grid grid-cols-[984px_312px] items-start gap-6">
                <article aria-labelledby="community-post-title" className="rounded-feed-lg bg-surface p-9">
                    <div className="flex items-center gap-2 text-[20px]">
                        {post.prefix && (
                            <>
                                <span className="text-mute">{post.prefix}</span>
                                <span aria-hidden="true" className="text-mute-light">·</span>
                            </>
                        )}
                        <span className="text-mute-light"><RelativeTime iso={post.publishedAt} fallback={post.postedAgo} /></span>
                    </div>
                    <h1 id="community-post-title" className="mt-3 max-w-[480px] text-[32px] leading-[1.4] font-extrabold">{post.title}</h1>

                    <div className="mt-[22px] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <AuthorAvatar imageUrl={post.author.imageUrl} fallback={post.author.avatar} sizeClass="size-10" />
                            <div>
                                <p className="text-[20px] font-bold">{post.author.name}</p>
                                <p className="mt-0.5 text-[20px] text-mute-light">우리의 소중한 순간 나눠요</p>
                            </div>
                        </div>
                        <PostOwnerActions key={post.id} postId={post.id} />
                    </div>

                    {post.attachments ? (
                        // 글을 수정해 투표 항목이 바뀌면 투표 상태를 새로 만듭니다.
                        <PostAttachments
                            key={`${post.id}-${post.attachments.poll?.options.join("|")}`}
                            attachments={{
                                ...post.attachments,
                                photos: photos.filter((_, index) => !isPlaced("photo", index)),
                                videos: videos.filter((_, index) => !isPlaced("video", index)),
                                places: places.filter((_, index) => !isPlaced("place", index)),
                            }}
                            postId={post.id}
                        />
                    ) : (
                        <div aria-hidden="true" className="mt-[22px] h-[300px] rounded-feed-lg bg-placeholder" />
                    )}

                    <div className="mt-[22px] space-y-[15px] text-[20px] leading-[30px]">
                        {blocks.map((block, index) => {
                            if (block.type === "text") {
                                return block.text.split("\n").map((paragraph, line) => <p key={`${index}-${line}`}>{paragraph}</p>);
                            }
                            if (block.kind === "place") return <PostPlaceCard key={index} place={places[block.index]} />;
                            return block.kind === "photo" ? (
                                <PostPhoto key={index} src={photos[block.index]} alt={`첨부 사진 ${block.index + 1}`} size={block.size} align={block.align} />
                            ) : (
                                <PostVideo key={index} src={videos[block.index].url} />
                            );
                        })}
                    </div>

                    <ul className="mt-[19px] flex flex-wrap gap-2">
                        {post.tags.map((tag) => (
                            <li key={tag} className="rounded-full bg-placeholder px-3 py-[7px] text-[20px] text-mute">{tag}</li>
                        ))}
                    </ul>

                    <div className="mt-5 flex h-14 items-center gap-6 border-y border-line text-[20px] text-mute">
                        <CommunityLikeButton key={`like-${post.id}`} postId={post.id} baseLikes={post.likes} />
                        <span className="flex items-center gap-1.5">
                            <MessageCircle aria-hidden="true" className="size-3.5" />
                            댓글 <PostCommentCount postId={post.id} initialCount={post.comments} />
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Eye aria-hidden="true" className="size-3.5" />
                            조회 <PostViewCount key={post.id} postId={post.id} initialCount={post.views} />
                        </span>
                        <PostReportButton key={`report-${post.id}`} postId={post.id} />
                    </div>

                    <CommunityCommentSection key={post.id} postId={post.id} initialCount={post.comments} />
                </article>

                <aside aria-label="추천 정보">
                    <section className="rounded-feed-lg bg-surface p-[18px]">
                        <p aria-hidden="true" className="text-[20px] leading-7">💚</p>
                        <h2 className="mt-3 text-[20px] font-bold">함께여서 든든한 순간</h2>
                        <p className="mt-2 text-[20px] leading-7 text-mute">작은 응원도 나누면<br />누군가에게 큰 힘이 돼요.</p>
                        <Link href="/community" className="mt-3 inline-block text-[20px] font-bold text-brand-text hover:underline">다른 이야기 둘러보기 →</Link>
                    </section>
                </aside>
            </div>
        </div>
    );
}
