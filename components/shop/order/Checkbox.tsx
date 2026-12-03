import { InputHTMLAttributes } from "react";
import { Check } from "lucide-react";

// 시안의 민트색 바탕 + 흰 체크 모양
export default function Checkbox(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className">) {
    return (
        <span className="relative inline-flex size-5 shrink-0">
            <input type="checkbox" {...props} className="peer size-5 cursor-pointer appearance-none rounded-md border border-black/15 bg-white checked:border-transparent checked:bg-[#00C49A]" />
            <Check className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden="true" />
        </span>
    );
}
