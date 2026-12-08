"use client";

import { FormEvent, useState } from "react";
import { ArrowLeftRight, FileText, Heart, Package, Percent, Search } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

const FAQS = ["배송은 얼마나 걸리나요?", "교환·반품은 어떻게 하나요?", "환불은 언제 완료되나요?", "쿠폰은 어떻게 사용하나요?"];
const TOPICS = [
    { icon: FileText, title: "주문·결제", desc: "주문 확인부터 결제 방법까지" },
    { icon: Package, title: "배송 안내", desc: "배송 조회와 일정이 궁금해요" },
    { icon: ArrowLeftRight, title: "교환·반품", desc: "교환과 반품 절차를 확인해요" },
    { icon: Percent, title: "쿠폰·혜택", desc: "놓치기 아쉬운 쇼핑 혜택" },
];
const CHANNELS = [
    { title: "1:1 문의", desc: "문의 내용을 남겨주시면 순서대로 답변드려요.", action: "문의 작성하기" },
    { title: "채팅 상담", desc: "궁금한 점을 채팅으로 편하게 물어보세요.", action: "채팅 시작하기" },
    { title: "나의 문의 내역", desc: "접수한 문의와 답변을 한눈에 확인하세요.", action: "문의 내역 보기" },
];

export default function CustomerServicePage() {
    const showToast = useBabyshopStore((s) => s.showToast);
    const [keyword, setKeyword] = useState("");

    const search = (e: FormEvent) => {
        e.preventDefault();
        showToast(keyword.trim() ? `'${keyword.trim()}' 검색은 준비 중이에요.` : "검색어를 입력해 주세요.");
    };
    const soon = (name: string) => showToast(`${name}은(는) 준비 중이에요.`);

    return (
        <main className="mx-auto max-w-7xl px-8 pb-28 pt-14">
            <section className="relative overflow-hidden rounded-[40px] bg-bs-mint px-24 pb-20 pt-16 text-white">
                <p className="absolute left-14 top-3 text-[20px] font-semibold tracking-widest text-white/20">NESTEP HELP CENTER</p>
                <Heart className="absolute right-24 top-10 size-10 text-white/25" strokeWidth={1.5} aria-hidden="true" />
                <h1 className="mt-4 text-[48px] leading-[1.4] font-extrabold tracking-tight">무엇을 도와드릴까요?</h1>
                <p className="mt-5 text-[20px] font-semibold">엄마와 아기의 소중한 일상, 네스텝이 함께 도와드릴게요.</p>
                <form role="search" onSubmit={search} className="relative mt-9 max-w-162.5">
                    <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="궁금한 내용을 검색해 보세요" aria-label="도움말 검색"
                        className="h-17 w-full rounded-2xl bg-white px-6 text-[20px] text-[#284C45] outline-none placeholder:text-bs-sub" />
                    <button type="submit" aria-label="검색" className="absolute right-6 top-1/2 -translate-y-1/2 text-bs-mint"><Search className="size-5" /></button>
                </form>
            </section>

            <h2 className="mt-14 text-2xl font-bold text-[#284C45]">자주 찾는 질문</h2>
            <div className="mt-8 flex flex-wrap gap-4">
                {FAQS.map((q) => (
                    <button key={q} type="button" onClick={() => setKeyword(q)} className="rounded-2xl border border-black/10 bg-white px-10 py-4 text-[20px] text-[#284C45] transition hover:border-bs-mint hover:text-bs-mint">{q}</button>
                ))}
            </div>

            <h2 className="mt-16 text-2xl font-bold text-[#284C45]">어떤 도움이 필요하신가요?</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {TOPICS.map(({ icon: Icon, title, desc }) => (
                    <button key={title} type="button" onClick={() => soon(title)} className="rounded-3xl bg-white p-8 text-left shadow-[0_4px_16px_rgba(0,0,0,0.07)] transition hover:-translate-y-1">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-bs-mint-soft/60"><Icon className="size-5 text-bs-mint" /></span>
                        <span className="mt-5 block text-[20px] font-bold text-[#284C45]">{title}</span>
                        <span className="mt-3 block text-[20px] text-bs-sub">{desc}</span>
                    </button>
                ))}
            </div>

            <h2 className="mt-16 text-xl font-bold text-[#284C45]">편한 방법으로 상담해 주세요</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {CHANNELS.map((c) => (
                    <div key={c.title} className="rounded-3xl bg-[#C9F1EC] px-11 py-10">
                        <p className="text-xl font-bold text-[#284C45]">{c.title}</p>
                        <p className="mt-5 text-[20px] text-bs-sub">{c.desc}</p>
                        <button type="button" onClick={() => soon(c.title)} className="mt-6 text-[20px] font-bold text-bs-mint hover:underline">{c.action}</button>
                    </div>
                ))}
            </div>

            <div className="mt-16 flex items-center justify-between rounded-3xl bg-bs-yellow-soft px-12 py-9 text-[20px] text-bs-sub">
                <b className="text-[20px] text-[#284C45]">상담 운영 안내</b>
                <span>평일 09:00–18:00 · 점심 12:00–13:00 · 주말 및 공휴일 휴무</span>
                <span>010-1234-5678</span>
            </div>
        </main>
    );
}
