import YellowBanner from "../YellowBanner";

// 상품 문의 · 배송 안내 · 교환/반품 안내가 함께 쓰는 노란색 안내 박스
export function GuideNotice({ title, lines }: { title: string; lines: string[] }) {
    return (
        <YellowBanner className="px-7 py-10 md:px-14">
            <h3 className="text-[20px] font-bold leading-6 text-bs-ink">{title}</h3>
            <ul className="mt-2.5 text-[20px] leading-6.5 text-bs-ink">
                {lines.map((l) => <li key={l} className="break-keep">{l}</li>)}
            </ul>
        </YellowBanner>
    );
}

const STEP_TONE = {
    cream: "bg-[#F8F9F6]",
    mint: "bg-[#F3FAF7]",
};

export function GuideSteps({ steps, tone = "cream" }: { steps: [title: string, desc: string][]; tone?: keyof typeof STEP_TONE }) {
    return (
        <ol className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {steps.map(([title, desc], i) => (
                <li key={title} className={`rounded-3xl p-6 ${STEP_TONE[tone]}`}>
                    <span className="flex size-9 items-center justify-center rounded-full bg-white text-[20px] font-bold text-bs-mint">{String(i + 1).padStart(2, "0")}</span>
                    <h4 className="mt-5 text-[20px] font-bold text-bs-mint">{title}</h4>
                    <p className="mt-2 break-keep text-[20px] leading-6 text-bs-sub">{desc}</p>
                </li>
            ))}
        </ol>
    );
}

export function GuideTable({ title, rows }: { title: string; rows: [label: string, value: string][] }) {
    return (
        <div>
            <h3 className="mb-5 text-xl font-bold tracking-tight text-bs-ink">{title}</h3>
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-white">
                <table className="w-full text-[20px] leading-7 text-bs-ink">
                    <tbody>
                        {rows.map(([label, value]) => (
                            <tr key={label} className="border-b border-black/5 last:border-b-0">
                                <th scope="row" className="w-28 bg-[#F7F8F5] px-6 py-5 text-left align-top font-bold md:w-56">{label}</th>
                                <td className="break-keep px-6 py-5 text-bs-ink/80 md:px-10">{value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
