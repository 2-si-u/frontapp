import type { ReactNode } from "react";

// 화면 폭에 따라 PC 화면과 모바일 화면 중 하나만 보여 준다. (768px 기준, 서버 렌더에서도 깜빡임이 없도록 CSS 로 나눈다.)
export default function Responsive({ pc, mobile }: { pc: ReactNode; mobile: ReactNode }) {
    return (
        <>
            <div className="hidden md:block">{pc}</div>
            <div className="md:hidden">{mobile}</div>
        </>
    );
}
