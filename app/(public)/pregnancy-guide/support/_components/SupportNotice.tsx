// 목록과 상세 아래에 붙는 안내 문구와 출처
export default function SupportNotice() {
    return (
        <div className="mt-12 flex items-center gap-3 rounded-[20px] border border-[#E3E8E6] bg-white px-6 py-4">
            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FFD95A] text-[15px] font-black">!</span>
            <p className="text-[13px] leading-6 text-[#4E5968]">
                정확한 내용은 원문과 담당 기관에서 확인하세요.<br />
                출처: 공공데이터포털(data.go.kr) · 행정안전부 「대한민국 공공서비스(혜택) 정보」
            </p>
        </div>
    );
}
