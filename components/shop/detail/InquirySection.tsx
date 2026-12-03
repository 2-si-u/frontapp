"use client";

import { useState } from "react";
import { Product } from "@/types/shop/shop.type";
import { INQUIRIES } from "@/api/shop/shop.data";
import { GuideNotice } from "./GuideBlocks";
import Pagination from "./Pagination";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

const PER_PAGE = 5;
const COLS = "grid grid-cols-[6rem_1fr_3.5rem] items-center gap-3 px-6 md:grid-cols-[9rem_1fr_9rem_9rem_3rem]";

export default function InquirySection({ product }: { product: Product }) {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [openId, setOpenId] = useState<number | null>(null);
    const [page, setPage] = useState(1);

    const list = INQUIRIES.slice(0, product.inquiryCount);
    const pages = Math.ceil(list.length / PER_PAGE);
    const items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    return (
        <div className="px-3">
            <h2 className="text-[32px] font-bold text-[#2A4B43]">상품 문의</h2>
            <p className="mt-3 mb-9 text-[13px] text-bs-sub">상품에 대해 궁금한 점을 남겨주시면 확인 후 안내해 드릴게요.</p>
            <GuideNotice title="문의 전 확인해 주세요" lines={["주문·결제·배송 상태는 마이페이지에서 확인할 수 있어요.", "개인정보가 포함된 문의는 비밀글로 작성해 주세요."]} />

            <div className="mt-7 mb-5 flex items-center justify-between gap-4">
                <h3 className="px-2 text-[22px] font-bold text-[#2A4B43]">전체 문의 {list.length}</h3>
                <button type="button" onClick={() => showToast("로그인 후 문의를 남길 수 있어요.")}
                    className="h-11 w-50 rounded-full bg-bs-mint text-[15px] text-white transition hover:opacity-90">
                    상품 문의하기
                </button>
            </div>

            <div className={`${COLS} rounded-xl bg-[#F8F8F6] py-4 text-xs font-bold text-bs-sub`}>
                <span className="px-2.5">답변 상태</span>
                <span className="md:px-8">문의 내용</span>
                <span className="text-center">작성자</span>
                <span className="hidden text-center md:block">작성일</span>
            </div>

            {list.length === 0 && <p className="border-b border-black/10 py-16 text-center text-sm text-bs-sub">아직 등록된 문의가 없어요.</p>}

            <ul>
                {items.map((q) => {
                    const isOpen = openId === q.id;
                    return (
                        <li key={q.id} className="border-b border-black/10">
                            <button type="button" aria-expanded={q.secret ? undefined : isOpen}
                                onClick={() => (q.secret ? showToast("비밀글은 작성자만 볼 수 있어요.") : setOpenId(isOpen ? null : q.id))}
                                className={`${COLS} w-full py-6 text-left text-[#2A4B43] hover:bg-bs-cream/60`}>
                                <span className="w-23 rounded-full bg-[#EAF9F4] py-1 text-center text-[13px] font-bold text-bs-mint">{q.answered ? "답변 완료" : "답변 대기"}</span>
                                <span className="text-[15px] md:px-8">{q.title}</span>
                                <span className="text-center text-sm text-bs-sub">{q.author}</span>
                                <span className="hidden text-center text-sm text-bs-sub md:block">{q.date}</span>
                            </button>
                            {isOpen && (
                                <div className="mb-4 rounded-2xl bg-bs-cream p-6 text-sm leading-relaxed">
                                    {q.answered ? <><b className="text-bs-mint">베이비샵</b><p className="mt-1">{q.answer}</p></> : "답변을 준비하고 있어요. 조금만 기다려 주세요."}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>

            <Pagination label="문의 페이지" page={page} pages={pages} onChange={(n) => { setPage(n); setOpenId(null); }} />
        </div>
    );
}
