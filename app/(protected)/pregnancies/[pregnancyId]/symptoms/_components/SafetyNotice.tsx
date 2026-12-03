// 의료진 문의 안내 문구 (디자인 이미지의 분홍 안내 바)
export default function SafetyNotice() {
    return (
        <p className="mt-[52px] flex h-[50px] w-[727px] max-w-full items-center gap-3 rounded-xl bg-[#FFF1F4] px-[23px] text-[14px] font-bold text-[#C2415D]">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FF6F8E] text-[14px] leading-none text-white" aria-hidden="true">!</span>
            출혈, 심한 복통, 태동 감소 등 우려되는 증상이 있을 경우 기록만 하지 말고 의료진에게 바로 문의하세요.
        </p>
    );
}
