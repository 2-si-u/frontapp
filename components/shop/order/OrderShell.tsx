import { Fragment, ReactNode } from "react";
import { ChevronRight, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["장바구니", "주문서 작성", "주문 완료"];

interface Props {
    step: 1 | 2 | 3;
    count?: number;
    desc?: string;
    children: ReactNode;
}

// 단계별 시안(shopping-cart / order-form / order.png)의 제목 영역 차이
const LOOK = {
    1: { main: "pt-15.5", head: "border-b-2 border-bs-ink pb-5", title: "text-[30px] text-[#222222]", desc: "mt-3 text-xs", list: "gap-3 pb-1.5", item: "gap-2 text-[13px]", arrow: true },
    2: { main: "pt-18", head: "border-b border-black/10 pb-7", title: "text-[34px] text-[#284C45]", desc: "mt-3 text-xs", list: "mr-13.5 gap-18 pb-1", item: "gap-2.5 text-[13px]", arrow: false },
    3: { main: "pt-19.5", head: "border-b border-black/10 pb-6.5", title: "text-[32px] text-[#284C45]", desc: "mt-5 text-sm", list: "mr-13 pb-8", item: "w-[135px] gap-2.5 whitespace-nowrap text-[13px] last:w-[98px]", arrow: true },
} as const;

// 장바구니·주문서·주문 완료 공통: 제목 + 진행 단계
export default function OrderShell({ step, count, desc, children }: Props) {
    const look = LOOK[step];
    return (
        <main className={cn("mx-auto w-full max-w-desktop-n pb-28", look.main)}>
            <div className={cn("flex items-end justify-between", look.head)}>
                <div>
                    <h1 className={cn("font-bold", look.title, "leading-tight")}>
                        {STEPS[step - 1]}
                        {count !== undefined && <span className="ml-3 text-bs-mint">{count}</span>}
                    </h1>
                    {desc && <p className={cn("text-[#82958E]", look.desc)}>{desc}</p>}
                </div>
                <ol className={cn("flex items-center", look.list)}>
                    {STEPS.map((label, i) => (
                        <Fragment key={label}>
                            {i > 0 && look.arrow && <li aria-hidden="true" className="flex w-5 justify-center"><ChevronRight className="size-3.5 text-bs-sub" /></li>}
                            <li aria-current={step === i + 1 ? "step" : undefined} className={cn("flex items-center", look.item)}>
                                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold", step === i + 1 ? "bg-bs-mint text-white" : "bg-[#F1F3F2] text-bs-sub")}>0{i + 1}</span>
                                <span className={step === i + 1 ? "font-bold text-[#284C45]" : "text-bs-sub"}>{label}</span>
                            </li>
                        </Fragment>
                    ))}
                </ol>
            </div>
            {children}
        </main>
    );
}

export function BrandBanner({ large, className }: { large?: boolean; className?: string }) {
    return (
        <div className={cn("flex items-center justify-between rounded-3xl bg-bs-mint text-white", large ? "mt-18 h-28 px-15" : "mt-14 px-12 py-7", className)}>
            <div>
                <p className={cn("font-bold", large ? "text-[21px]" : "text-lg")}>엄마의 오늘에, 아기의 포근한 내일</p>
                <p className={cn("text-[10px] font-semibold tracking-wider", large ? "mt-2.5" : "mt-1.5")}>NESTEP BABY SHOP</p>
            </div>
            <Heart className="mr-2 size-8" strokeWidth={1.8} aria-hidden="true" />
        </div>
    );
}
