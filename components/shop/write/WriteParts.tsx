import { ReactNode } from "react";

// 리뷰·상품 문의 작성 화면이 함께 쓰는 틀과 입력칸
export function WriteShell({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
    return (
        <main className="mx-auto w-260 pb-28 pt-[26px] text-[#263D37]">
            <h1 className="text-[48px] leading-[1.4] font-extrabold tracking-tight">{title}</h1>
            <p className="mt-4.5 text-[20px] leading-6 text-[#7C8B87]">{desc}</p>
            {children}
        </main>
    );
}

export function FieldLabel({ htmlFor, id, required, className, children }: { htmlFor?: string; id?: string; required?: boolean; className: string; children: ReactNode }) {
    const Tag = htmlFor ? "label" : "p";
    return (
        <Tag htmlFor={htmlFor} id={id} className={`block text-[20px] font-bold leading-7 ${className}`}>
            {children}{required && " *"}
        </Tag>
    );
}

export const INPUT = "w-full rounded-2xl border border-black/8 bg-white px-9 text-[20px] outline-none transition placeholder:text-[#7C8B87] focus:border-bs-mint";

export const count = (value: string, max: number) => `${value.length.toLocaleString("ko-KR")} / ${max.toLocaleString("ko-KR")}`;

export function FormActions({ submitLabel, onCancel, className }: { submitLabel: string; onCancel: () => void; className: string }) {
    return (
        <div className={`ml-25.5 flex gap-5 ${className}`}>
            <button type="button" onClick={onCancel} className="h-13 w-50 rounded-2xl border border-black/8 bg-white text-[20px] font-bold transition hover:border-bs-mint">취소</button>
            <button type="submit" className="h-13 w-140 rounded-2xl bg-[#00B894] text-[20px] font-bold text-white transition hover:brightness-95">{submitLabel}</button>
        </div>
    );
}
