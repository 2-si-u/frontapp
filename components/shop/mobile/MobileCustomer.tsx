"use client";

import { FormEvent, useState } from "react";
import { ArrowLeftRight, ChevronRight, FileText, Headphones, ClipboardList, Package, Percent, Search } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { MobileBar, MobileMain } from "./MobileShell";

const FAQS = ["배송은 얼마나 걸리나요?", "교환·반품은 어떻게 하나요?", "환불은 언제 완료되나요?", "쿠폰은 어떻게 사용하나요?"];
const CHANNELS = [
    { icon: ClipboardList, title: "1:1 문의", desc: "문의 남기기" },
    { icon: Headphones, title: "채팅 상담", desc: "채팅 시작하기" },
    { icon: ClipboardList, title: "나의 문의", desc: "답변 확인하기" },
];
const TOPICS = [
    { icon: FileText, title: "주문·결제" },
    { icon: Package, title: "배송 안내" },
    { icon: ArrowLeftRight, title: "교환·반품" },
    { icon: Percent, title: "쿠폰·혜택" },
];

// 고객센터 (mobile/Customer.png 시안)
export default function MobileCustomer() {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [keyword, setKeyword] = useState("");
    const soon = (name: string) => showToast(`${name}은(는) 준비 중이에요.`);
    const search = (e: FormEvent) => {
        e.preventDefault();
        showToast(keyword.trim() ? `'${keyword.trim()}' 검색은 준비 중이에요.` : "검색어를 입력해 주세요.");
    };

    return (
        <MobileMain>
            <MobileBar title="고객센터" />
            <section className="mx-5 mt-4 rounded-[20px] bg-[#FFEC6B] px-4 pb-4 pt-6">
                <p className="px-2 text-[10px] font-bold tracking-wider text-bs-mint">NESTEP HELP</p>
                <h2 className="mt-2 px-2 text-[22px] font-bold">무엇을 도와드릴까요?</h2>
                <p className="mt-2 px-2 text-[12px] text-[#7B7A55]">작은 궁금함도 편하게 물어보세요.</p>
                <form role="search" onSubmit={search} className="mt-4">
                    <label className="flex h-12 items-center rounded-2xl bg-white pl-4 pr-4">
                        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="궁금한 내용을 검색해 보세요" aria-label="도움말 검색"
                            className="min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-[#82958E]" />
                        <button type="submit" aria-label="검색"><Search className="size-4.5 text-bs-mint" /></button>
                    </label>
                </form>
            </section>

            <section className="mt-7 px-5">
                <h2 className="text-[15px] font-bold">어떤 도움이 필요하신가요?</h2>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                    {CHANNELS.map(({ icon: Icon, title, desc }) => (
                        <button key={title} type="button" onClick={() => soon(title)} className="flex flex-col items-center rounded-[18px] bg-[#E6F8F5] px-1 py-4">
                            <Icon className="size-8 text-bs-mint" strokeWidth={1.4} />
                            <span className="mt-2 text-[13px] font-bold">{title}</span>
                            <span className="mt-1 text-[10px] text-[#82958E]">{desc}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="mt-9 px-5">
                <h2 className="text-[15px] font-bold">쇼핑 이용 안내</h2>
                <div className="mt-4 grid grid-cols-2 gap-3">
                    {TOPICS.map(({ icon: Icon, title }) => (
                        <button key={title} type="button" onClick={() => soon(title)} className="flex h-15 items-center gap-4 rounded-2xl border border-[#E1ECE8] bg-white px-5 text-left">
                            <Icon className="size-5 text-bs-mint" strokeWidth={1.6} />
                            <span className="text-[13px] font-bold">{title}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="mt-9 px-5">
                <div className="flex items-center justify-between px-1">
                    <h2 className="text-[15px] font-bold">자주 찾는 질문</h2>
                    <button type="button" onClick={() => soon("전체보기")} className="text-[12px] font-bold text-bs-mint">전체보기</button>
                </div>
                <ul className="mt-3 divide-y divide-[#E6E9E8] border-b border-[#E6E9E8]">
                    {FAQS.slice(0, 3).map((q) => (
                        <li key={q}>
                            <button type="button" onClick={() => setKeyword(q)} className="flex w-full items-center justify-between px-1 py-4 text-left text-[12px]">{q}<ChevronRight className="size-4 text-[#A8B3AF]" /></button>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mx-5 mt-8 rounded-[20px] bg-[#F6F5EF] px-6 py-5">
                <h2 className="text-[14px] font-bold">상담 운영 안내</h2>
                <p className="mt-3 text-[11px] leading-6 text-[#82958E]">평일 09:00–18:00 · 점심 12:00–13:00<br />주말 및 공휴일 휴무<br />010-1234-5678</p>
            </section>
        </MobileMain>
    );
}
