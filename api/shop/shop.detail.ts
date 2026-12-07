// 상품 상세 페이지에서 상품별로 달라지는 문구와 리뷰 목업
import { DetailCopy, Product, Review } from "@/types/shop/shop.type";
import { REVIEWS } from "./shop.data";

const BATH_TUB_ID = 10;

const BATH_TUB_COPY: DetailCopy = {
    eyebrow: "NESTEP'S BATH PICK",
    headline: ["목욕 시간이,", "조금 더 안심되도록."],
    intro: "물 온도 확인부터 미끄럼 걱정까지.\n아기와 보호자 모두 편안한 목욕 시간을 준비해 보세요.",
    bannerEyebrow: "SAFE BATH DETAILS",
    bannerTitle: ["아기를 생각한", "욕조의 구조"],
    bannerDesc: "아기의 자세와 보호자의 손길을 함께 고려했어요.\n아래 항목을 눌러 자세히 확인해 보세요.",
    points: [
        { label: "엉덩이 범퍼", desc: "바닥의 유선형 범퍼가 앉은 아기의 엉덩이를 받쳐 흘러내림을 줄여 줘요." },
        { label: "기대기 편한 각도", desc: "완만한 등받이 각도로 아기가 머리까지 편안하게 기댈 수 있어요." },
        { label: "넘어짐 방지 바닥", desc: "뒷바닥을 넓고 단단하게 설계해 무게가 뒤로 쏠리는 것을 줄였어요." },
        { label: "온도 감지 · 퀵 배수", desc: "물 온도를 확인하기 쉽고, 목욕 후에는 빠르게 물을 비울 수 있어요. 입욕 전에는 손목 안쪽으로 한 번 더 확인해 주세요." },
    ],
    paletteTitle: "욕실에 편안하게 어울리는 세 가지 컬러",
    imageFit: "contain",
    swatchOnly: true,
};

const DEFAULT_COPY: Omit<DetailCopy, "intro"> = {
    eyebrow: "NESTEP'S SOFT PICK",
    headline: ["오늘의 쉼이,", "조금 더 포근해지도록."],
    bannerEyebrow: "THE SMALL DETAILS",
    bannerTitle: ["손끝에 닿는", "부드러운 디테일"],
    bannerDesc: "은은한 크림 컬러와 섬세한 원단의 결.\n가까이 볼수록 느껴지는 포근함을 만나보세요.",
    points: [
        { label: "분리형 커버", desc: "세탁과 관리를 더 쉽게 만들었어요." },
        { label: "숨김 지퍼", desc: "세탁과 관리를 더 쉽게 만들었어요." },
    ],
    paletteTitle: "우리 집에 어울리는 두 가지 편안함",
    imageFit: "cover",
};

export const getDetailCopy = (product: Product): DetailCopy =>
    product.id === BATH_TUB_ID
        ? BATH_TUB_COPY
        : { ...DEFAULT_COPY, intro: `${product.summary}.\n하루의 끝에서 가장 편안한 순간을 만들어 드려요.` };

const BATH_TUB_REVIEWS: Review[] = [
    { id: 1, author: "김**", rating: 5, date: "2026.11.20", title: "물 온도 확인이 편해졌어요.", content: "목욕 전에 온도를 바로 확인할 수 있어서 마음이 놓여요.", photo: false },
    { id: 2, author: "박**", rating: 5, date: "2026.11.20", title: "바닥 범퍼 덕분에 덜 미끄러워요.", content: "아기가 발을 움직여도 아래로 쭉 흘러내리지 않아 씻기기 수월했어요.", photo: false },
    { id: 3, author: "이**", rating: 5, date: "2026.11.20", title: "선물로 받았는데 만족해요.", content: "색이 은은해서 욕실에 두어도 깔끔하고 마감도 매끈해요.", photo: false },
    { id: 4, author: "최**", rating: 5, date: "2026.11.19", title: "손목 부담이 줄었어요.", content: "등받이 각도가 있어서 아기를 받치는 손에 힘이 덜 들어가요.", photo: false },
    { id: 5, author: "정**", rating: 5, date: "2026.11.18", title: "세척과 건조가 쉬워요.", content: "물이 빨리 빠지고 틈이 많지 않아 헹구기 편했어요.", photo: false },
    { id: 6, author: "강**", rating: 4, date: "2026.11.17", title: "크기가 넉넉해요.", content: "욕실에 둘 자리는 미리 재 보는 게 좋아요. 오래 쓸 수 있을 것 같아요.", photo: false },
    { id: 7, author: "조**", rating: 5, date: "2026.11.15", title: "출산 선물로 추천해요.", content: "선물했는데 받은 분이 바로 잘 쓰고 있다고 했어요.", photo: false },
    { id: 8, author: "윤**", rating: 5, date: "2026.11.14", title: "단단하고 안정적이에요.", content: "물을 받아도 흔들림이 적어서 안심하고 씻겼어요.", photo: false },
    { id: 9, author: "장**", rating: 4, date: "2026.11.12", title: "가격 대비 만족해요.", content: "마감이 깔끔하고 구조가 단순해서 쓰기 편해요.", photo: false },
    { id: 10, author: "임**", rating: 5, date: "2026.11.11", title: "매일 목욕할 때 쓰고 있어요.", content: "아기가 편하게 기대 있어서 목욕 시간이 한결 여유로워졌어요.", photo: false },
    { id: 11, author: "한**", rating: 5, date: "2026.11.09", title: "물이 덜 식는 느낌이에요.", content: "몸이 충분히 잠겨서 아기가 편안해했어요.", photo: false },
    { id: 12, author: "오**", rating: 4, date: "2026.11.07", title: "색상이 차분해요.", content: "욕실 분위기와 잘 어울려요.", photo: false },
    { id: 13, author: "서**", rating: 5, date: "2026.11.05", title: "재구매 의사 있어요.", content: "가족에게도 하나 선물하려고 해요.", photo: false },
    { id: 14, author: "신**", rating: 5, date: "2026.11.03", title: "포장이 꼼꼼했어요.", content: "흠집 없이 깨끗하게 도착했어요.", photo: false },
    { id: 15, author: "권**", rating: 4, date: "2026.11.02", title: "점점 익숙해지고 있어요.", content: "처음에는 자세 잡기가 낯설었는데 며칠 쓰니 편해졌어요.", photo: false },
];

export const getReviews = (productId: number) => (productId === BATH_TUB_ID ? BATH_TUB_REVIEWS : REVIEWS);
