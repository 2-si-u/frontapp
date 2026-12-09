interface Props {
    label?: string;
    onClick: () => void;
}

// 상품 목록 아래 가운데에 놓는 더보기 버튼
export default function MoreButton({ label = "더보기", onClick }: Props) {
    return (
        <div className="mt-12 flex justify-center">
            <button
                type="button"
                onClick={onClick}
                className="h-11.25 w-41.5 rounded-2xl bg-[#9BE9DC] text-[20px] font-bold text-[#5F6F6B] transition hover:bg-bs-mint hover:text-white"
            >
                {label}
            </button>
        </div>
    );
}
