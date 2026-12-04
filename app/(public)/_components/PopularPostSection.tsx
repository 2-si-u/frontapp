import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ImageIcon } from "lucide-react";
import { FEED_CATEGORIES } from "@/constants/community/feed";
import type { MainPostCard } from "@/types/main/main.type";

const cardClass = "block h-[452px] overflow-hidden rounded-[20px] bg-surface shadow-[0_4px_28px_rgb(0_0_0/0.08)]";
const emptyClass = "flex h-[452px] flex-col items-center justify-center gap-5 rounded-[20px] border border-line text-title text-mute";

interface PopularPostSectionProps {
    posts: MainPostCard[] | undefined; // undefined 는 아직 불러오기 전
    isError: boolean;
    onRetry: () => void;
    isPreview: boolean; // 예시 글은 실제 상세 화면이 없어 커뮤니티 목록으로 보냅니다.
}

// "이런 글이 인기있어요": 커뮤니티 인기글 3개
export default function PopularPostSection({ posts, isError, onRetry, isPreview }: PopularPostSectionProps) {
    return (
        <section className="relative h-[850px]" aria-labelledby="popular-heading">
            <div className="mx-auto w-330 pt-[88px]">
                <div className="mx-auto w-[1096px]">
                    <div className="flex items-center justify-between">
                        <h2 id="popular-heading" className="text-[50px] leading-[74px] font-extrabold tracking-[-0.03em] text-ink">이런 글이 인기있어요</h2>
                        <Link href="/community" className="mt-3 flex items-center gap-2 rounded-sm text-title font-bold text-primary hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                            커뮤니티 둘러보기 <ArrowRight size={18} aria-hidden="true" />
                        </Link>
                    </div>
                    <p className="mt-2 pl-2 text-[22px] leading-[33px] text-mute">다른 산모들의 관심사를 한눈에</p>

                    <div className="mt-[56px]" aria-live="polite">
                        {isError ? (
                            <div className={emptyClass} role="alert">
                                <p>인기글을 불러오지 못했어요.</p>
                                <button type="button" onClick={onRetry} className="rounded-pill bg-primary px-6 py-2.5 text-base font-bold text-white">다시 시도</button>
                            </div>
                        ) : !posts ? (
                            <div className="grid grid-cols-3 gap-11" role="status" aria-label="인기글을 불러오는 중">
                                {[1, 2, 3].map((key) => <div key={key} className="h-[452px] rounded-[20px] bg-surface-alt motion-safe:animate-pulse" />)}
                            </div>
                        ) : posts.length === 0 ? (
                            <div className={emptyClass}>
                                <p>아직 등록된 게시글이 없어요.</p>
                                <Link href="/community/new" className="rounded-pill bg-primary px-6 py-2.5 text-base font-bold text-white">첫 글 쓰기</Link>
                            </div>
                        ) : (
                            <ul className="grid grid-cols-3 gap-11">
                                {posts.map((post) => (
                                    <li key={post.id}>
                                        <Link href={isPreview ? "/community" : `/community/${post.id}`} className={`${cardClass} transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none`}>
                                            <span className="relative flex h-[287px] items-center justify-center bg-placeholder">
                                                {post.thumbnail_url
                                                    ? <Image src={post.thumbnail_url} alt="" fill sizes="336px" className="object-cover" />
                                                    : <ImageIcon size={48} strokeWidth={1.4} className="text-mute-light" aria-hidden="true" />}
                                            </span>
                                            <span className="block px-[18px] pt-[22px]">
                                                <span className="block truncate text-[17px] font-bold text-primary">{post.author_name}</span>
                                                <span className="mt-1.5 line-clamp-2 h-[52px] text-[20px] leading-[26px] font-bold break-words text-ink">{post.title}</span>
                                                <span className="mt-2 block text-[15px] text-mute">{post.category_label ?? FEED_CATEGORIES.find((item) => item.id === post.category)?.label ?? "커뮤니티"}</span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
