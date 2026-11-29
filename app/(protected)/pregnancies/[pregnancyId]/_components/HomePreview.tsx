import { Stethoscope, UsersRound } from "lucide-react";

// 케어팀과 우측 안내는 기획 확정 전 시안용 콘텐츠입니다. API·DB를 연결하지 않습니다.
export function CareTeamPreview() {
    return (
        <section className="mt-18" aria-labelledby="care-team-heading">
            <div className="flex items-center justify-between">
                <h2 id="care-team-heading" className="text-lg font-bold">우리 아이 케어팀</h2>
                <span className="text-xs text-[#7A8194]">구성 예시</span>
            </div>
            <div className="mt-7 space-y-7">
                {[
                    { label: "우리 아이 보호자", role: "보호자", action: "메시지", Icon: UsersRound, tone: "bg-[#F1EDFF] text-[#907EFF]" },
                    { label: "담당 의료진", role: "산부인과", action: "문의하기", Icon: Stethoscope, tone: "bg-[#E3FAF5] text-primary" },
                ].map(({ label, role, action, Icon, tone }) => (
                    <div key={label} className="flex items-center gap-3">
                        <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${tone}`}><Icon size={22} aria-hidden="true" /></span>
                        <div className="min-w-0 flex-1"><p className="font-semibold">{label}</p><p className="mt-1 text-xs text-[#7A8194]">{role}</p></div>
                        <button type="button" disabled title="케어팀 기능은 준비 중입니다." className="h-9.5 w-22 rounded-full bg-[#F4F4F5] text-xs disabled:cursor-default">{action}</button>
                    </div>
                ))}
            </div>
        </section>
    );
}

export function WeeklyPreview() {
    return (
        <aside className="col-span-12 rounded-3xl border border-[#E9ECF1] bg-white p-6 shadow-[0_4px_20px_rgb(9_39_77/0.06)] lg:col-span-3" aria-labelledby="weekly-news-heading">
            <h2 id="weekly-news-heading" className="text-lg font-bold">이번 주 아기 소식</h2>
            <p className="mt-1 text-sm text-[#7A8194]">28주 차 아기는 이렇게 자라고 있어요</p>
            <p className="mt-2 text-xs text-[#7A8194]">28주 기준 예시</p>
            <div className="mt-5 rounded-2xl bg-[#E3FAF5] p-5">
                <p className="text-sm text-[#7A8194]">지금 아기는</p><p className="mt-1 text-xl font-bold">가지만 해요</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                    {[{ label: "키", value: "약 37cm" }, { label: "몸무게", value: "약 1.1kg" }].map(({ label, value }) => (
                        <div key={label} className="rounded-xl bg-white px-3.5 py-3"><p className="text-xs text-[#7A8194]">{label}</p><p className="mt-0.5 whitespace-nowrap font-semibold text-[#00B99C]">{value}</p></div>
                    ))}
                </div>
            </div>
            <div className="mt-5 rounded-2xl bg-[#F7F8FA] p-5">
                <h3 className="text-sm font-bold">이번 주 아기 발달</h3>
                <ul className="mt-3 space-y-3 text-sm leading-5">
                    {["눈을 떴다 감았다 할 수 있어요", "밝은 빛에 반응하기 시작해요", "뇌가 빠르게 발달하는 시기예요", "피하지방이 쌓여 통통해져요"].map((item) => (
                        <li key={item} className="flex gap-2"><span className="text-primary" aria-hidden="true">•</span>{item}</li>
                    ))}
                </ul>
            </div>
            <div className="mt-5 rounded-2xl border border-[#E9ECF1] p-5">
                <h3 className="text-sm font-bold">엄마 몸의 변화</h3>
                <p className="mt-2 text-sm leading-5 text-[#7A8194]">배가 커지면서 다리 부종과 허리 통증이 생기기 쉬워요. 자기 전 다리를 심장보다 높게 올려 두면 도움이 돼요.</p>
            </div>
            <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl bg-[#E3FAF5] p-5">
                <div><p className="text-xs text-[#7A8194]">다음 검진 예시</p><p className="mt-1 text-sm font-bold">초음파 검사 · 11.21 (토)</p></div>
                <span className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white">D-3</span>
            </div>
        </aside>
    );
}
