"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, MessageCircleQuestion } from "lucide-react";
import { Inquiry, Product } from "@/types/shop/shop.type";
import { INQUIRIES } from "@/api/shop/shop.data";
import { GuideNotice } from "./GuideBlocks";
import Pagination from "./Pagination";
import SectionTitle from "./SectionTitle";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import useBoardStore from "@/stores/shop/useBoardStore";
import { formatFullDate } from "@/lib/format";

const PER_PAGE = 5;
const COLS = "grid grid-cols-[6rem_1fr_3.5rem] items-center gap-3 px-6 md:grid-cols-[9rem_1fr_9rem_9rem_3rem]";

export default function InquirySection({ product }: { product: Product }) {
    const showToast = useBabyshopStore((s) => s.showToast);
    const router = useRouter();
    const allMine = useBoardStore((s) => s.inquiries);
    const [openId, setOpenId] = useState<number | null>(null);
    const [page, setPage] = useState(1);

    // 내가 쓴 문의는 맨 앞에 두며, 비밀글이어도 펼쳐 볼 수 있다.
    const mine = allMine.filter((q) => q.productId === product.id);
    const list: (Inquiry & { mine?: boolean; content?: string; photos?: string[] })[] = [
        ...mine.map((q) => ({ ...q, author: "나", answered: false, answer: "", mine: true, title: `[${q.type}] ${q.title}` })),
        ...INQUIRIES.slice(0, product.inquiryCount),
    ];
    const pages = Math.ceil(list.length / PER_PAGE);
    const items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    return (
        <div className="px-3">
            <SectionTitle eyebrow="Q&A" title="상품 문의" desc="상품에 대해 궁금한 점을 남겨주시면 확인 후 안내해 드릴게요." />
            <GuideNotice title="문의 전 확인해 주세요" lines={["주문·결제·배송 상태는 마이페이지에서 확인할 수 있어요.", "개인정보가 포함된 문의는 비밀글로 작성해 주세요."]} />

            <div className="mt-14 mb-5 flex flex-wrap items-center justify-between gap-4">
                <h3 className="text-xl font-bold tracking-tight text-bs-ink">전체 문의 <span className="text-bs-mint">{list.length}</span></h3>
                <button type="button" onClick={() => router.push(`/shop/inquiry?productId=${product.id}`)}
                    className="h-12 rounded-full bg-bs-mint px-10 text-[20px] font-bold text-white transition hover:opacity-90">
                    상품 문의하기
                </button>
            </div>

            {list.length === 0 ? (
                <div className="flex flex-col items-center rounded-3xl border border-dashed border-black/10 bg-[#F7F9F7] px-6 py-16 text-center">
                    <span className="flex size-14 items-center justify-center rounded-full bg-bs-mint-soft">
                        <MessageCircleQuestion className="size-7 text-bs-mint" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[20px] font-bold text-bs-ink">아직 등록된 문의가 없어요.</p>
                    <p className="mt-2 break-keep text-[20px] leading-6 text-bs-sub">궁금한 점이 있다면 &apos;상품 문의하기&apos;로 첫 문의를 남겨 주세요.</p>
                </div>
            ) : (
                <>
                    <div className={`${COLS} rounded-xl bg-[#F7F9F7] py-4 text-[20px] font-bold text-bs-sub`}>
                        <span className="px-2.5">답변 상태</span>
                        <span className="md:px-8">문의 내용</span>
                        <span className="text-center">작성자</span>
                        <span className="hidden text-center md:block">작성일</span>
                    </div>

                    <ul>
                        {items.map((q) => {
                            const isOpen = openId === q.id;
                            const locked = q.secret && !q.mine;
                            return (
                                <li key={q.id} className="border-b border-black/10">
                                    <button type="button" aria-expanded={locked ? undefined : isOpen}
                                        onClick={() => (locked ? showToast("비밀글은 작성자만 볼 수 있어요.") : setOpenId(isOpen ? null : q.id))}
                                        className={`${COLS} w-full py-6 text-left text-bs-ink hover:bg-bs-cream/60`}>
                                        <span className="w-23 rounded-full bg-bs-mint-soft py-1 text-center text-[20px] font-bold text-bs-mint">{q.answered ? "답변 완료" : "답변 대기"}</span>
                                        <span className="break-words text-[20px] md:px-8">
                                            {q.mine && q.secret && <Lock className="mr-1.5 inline size-3.5 align-[-2px] text-bs-sub" aria-label="비밀글" />}
                                            {q.title}
                                        </span>
                                        <span className="text-center text-[20px] text-bs-sub">{q.author}</span>
                                        <span className="hidden text-center text-[20px] text-bs-sub md:block">{formatFullDate(q.date)}</span>
                                    </button>
                                    {isOpen && (
                                        <div className="mb-4 rounded-2xl bg-bs-cream p-6 text-[20px] leading-relaxed">
                                            {q.content && <p className="mb-4 whitespace-pre-line break-words text-bs-ink">{q.content}</p>}
                                            {q.photos && q.photos.length > 0 && (
                                                <div className="mb-4 flex gap-2">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    {q.photos.map((src, i) => <img key={i} src={src} alt={`문의 첨부 사진 ${i + 1}`} className="size-20 rounded-xl object-cover" />)}
                                                </div>
                                            )}
                                            {q.answered ? <><b className="text-bs-mint">베이비샵</b><p className="mt-1">{q.answer}</p></> : "답변을 준비하고 있어요. 조금만 기다려 주세요."}
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}

            <Pagination label="문의 페이지" page={page} pages={pages} onChange={(n) => { setPage(n); setOpenId(null); }} />
        </div>
    );
}
