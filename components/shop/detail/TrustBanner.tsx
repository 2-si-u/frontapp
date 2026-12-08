import { Gift, ShieldCheck, Truck } from "lucide-react";
import MintBanner from "../MintBanner";

const ITEMS = [
    { icon: ShieldCheck, title: "엄마를 생각한 안심 소재", desc: "검증된 소재만 엄선했어요" },
    { icon: Gift, title: "마음을 전하는 선물", desc: "포장 서비스를 제공해요" },
    { icon: Truck, title: "무료배송 · 빠른 출고", desc: "오후 2시 이전 주문 당일 출고" },
];

export default function TrustBanner() {
    return (
        <MintBanner className="grid grid-cols-1 gap-5 py-6 md:grid-cols-3">
            {ITEMS.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-white/20"><Icon className="size-5" /></span>
                    <div><p className="text-[20px] font-bold">{title}</p><p className="text-[20px] opacity-80">{desc}</p></div>
                </div>
            ))}
        </MintBanner>
    );
}
