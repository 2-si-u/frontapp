// 상품 문의 · 배송 안내 · 교환/반품 안내가 함께 쓰는 블록
export function GuideNotice({ title, lines, tone = "yellow" }: { title: string; lines: string[]; tone?: "yellow" | "mint" }) {
    return (
        <div className={`rounded-3xl px-8 py-8 md:px-16 ${tone === "yellow" ? "bg-[#FFF085]" : "bg-[#EAF9F4]"}`}>
            <h3 className="text-xl font-bold text-[#2A4B43]">{title}</h3>
            <div className="mt-4 space-y-1.5 text-sm leading-relaxed text-[#2A4B43]">
                {lines.map((l) => <p key={l}>{l}</p>)}
            </div>
        </div>
    );
}

export function GuideSteps({ steps, tone = "cream" }: { steps: [title: string, desc: string][]; tone?: "cream" | "mint" }) {
    return (
        <ol className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {steps.map(([title, desc], i) => (
                <li key={title} className={`rounded-2xl px-8 py-7 ${tone === "cream" ? "bg-[#F8F8F6]" : "bg-[#F4FAF8]"}`}>
                    <h4 className="flex gap-3 text-xl font-bold text-bs-mint">
                        <span>{String(i + 1).padStart(2, "0")}</span>{title}
                    </h4>
                    <p className="mt-5 text-sm text-bs-sub">{desc}</p>
                </li>
            ))}
        </ol>
    );
}

export function GuideTable({ title, rows }: { title: string; rows: [label: string, value: string][] }) {
    return (
        <div>
            <h3 className="mb-6 text-[22px] font-bold text-[#2A4B43]">{title}</h3>
            <table className="w-full text-sm text-[#2A4B43]">
                <tbody>
                    {rows.map(([label, value]) => (
                        <tr key={label} className="border-b border-black/10">
                            <th scope="row" className="w-28 bg-[#F8F8F6] px-7 py-5 text-left font-bold md:w-64">{label}</th>
                            <td className="px-8 py-5">{value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
