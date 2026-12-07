// 베이비샵 목업 데이터 (백엔드 GET /babyshop/products 응답과 동일한 구조)
import { Category, Inquiry, Product, Review } from "@/types/shop/shop.type";

export const CATEGORIES: Category[] = [
    { key: "all", label: "전체", emoji: "🍀", tint: "#D9F5EC" },
    { key: "mom", label: "엄마 케어", emoji: "🌳", tint: "#E3F3D3" },
    { key: "clothes", label: "의류·잡화", emoji: "👕", tint: "#FFE9A8" },
    { key: "feeding", label: "수유·이유", emoji: "🍼", tint: "#DDEBFA" },
    { key: "sleep", label: "수면·침구", emoji: "🌙", tint: "#E4DBFA" },
    { key: "bath", label: "목욕·위생", emoji: "🛁", tint: "#D3F2EC" },
    { key: "play", label: "외출·놀이", emoji: "🧸", tint: "#FFE0DA" },
    { key: "gift", label: "선물 세트", emoji: "🎁", tint: "#FFD9E3" },
];

const COMMON_FEATURES = [
    { title: "까다로운 기준으로 고른 소재", desc: "피부에 닿는 부분까지 꼼꼼하게 확인했어요." },
    { title: "손쉽게 관리하는 구조", desc: "분리 세탁이 가능해 늘 청결하게 사용해요." },
    { title: "엄마와 아기 모두를 위한 설계", desc: "하루의 순간마다 편안함을 더했어요." },
];

const img = (id: number, files: string[]) => files.map((f) => `/assets/images/shop/products/${id}/${f}`);

function mk(
    id: number, name: string, brand: string, category: Product["category"], emoji: string, tint: string,
    price: number, originalPrice: number, rating: number, reviewCount: number, inquiryCount: number,
    summary: string, images: string[], detailImages: (string | string[])[], specLabel: string, specValue: string,
    extra: Partial<Pick<Product, "label" | "discount" | "options" | "features" | "specs">> = {},
): Product {
    return {
        id, name, brand, category, emoji, tint, price, originalPrice, rating, reviewCount, inquiryCount, summary,
        images: img(id, images),
        detailImages: detailImages.map((d) => (Array.isArray(d) ? img(id, d) : img(id, [d])[0])),
        options: [{ name: "기본", swatch: tint }],
        features: COMMON_FEATURES,
        specs: [{ label: "상품명", value: name }, { label: "브랜드", value: brand }, { label: specLabel, value: specValue }],
        ...extra,
    };
}

// 1~10은 assets/image/product 폴더, 11~15는 babyshop.png 시안에서 잘라낸 이미지를 사용. images: 갤러리(정사각 썸네일), detailImages: 상세 설명 이미지
export const PRODUCTS: Product[] = [
    {
        id: 1, name: "F자 임산부 바디필로우", brand: "NESTEP SELECT", label: "엄마 케어", category: "mom",
        emoji: "🛏️", tint: "#F6F1E7", price: 98400, originalPrice: 170000, discount: 15, rating: 4.8, reviewCount: 120, inquiryCount: 12,
        summary: "엄마의 몸을 부드럽게 감싸는 포근 소재",
        images: img(1, ["1.webp", "2.webp", "3.webp", "4.webp", "5.webp"]),
        detailImages: [
            ...img(1, ["hd/01.jpg", "02.gif", "hd/03.jpg", "04.gif", "hd/05.jpg", "hd/06.jpg", "07.gif"]),
            img(1, ["hd/08-1.jpg", "hd/08-2.jpg", "hd/08-3.jpg", "hd/08-4.jpg", "hd/09-1.jpg", "hd/09-2.jpg", "hd/09-3.jpg", "hd/09-4.jpg"]), // 원본 폭 364/366px → 나란히 배치해 확대 없이 표시
            ...img(1, ["hd/10-1.jpg", "hd/10-2.jpg", "hd/11-1.jpg", "hd/11-2.jpg", "hd/12-1.jpg", "hd/12-2.jpg", "hd/12-3.jpg", "13.gif", "hd/14.jpg", "hd/15-1.jpg", "hd/15-2.jpg", "hd/16.jpg", "hd/17-1.jpg", "hd/17-2.jpg"]),
        ],
        options: [{ name: "크림 아이보리", swatch: "#F1E9D8" }, { name: "세이지 민트", swatch: "#B7C9B0" }],
        features: [
            { title: "포근하게 감싸는 F자 곡선", desc: "배와 허리, 다리까지 한 번에 받쳐 줘요." },
            { title: "손끝에 닿는 부드러운 촉감", desc: "순면 100% 겉감으로 피부에 순해요." },
            { title: "분리해서 관리하는 커버", desc: "지퍼 분리형으로 세탁이 간편해요." },
        ],
        specs: [
            { label: "상품명", value: "F자 임산부 바디필로우" },
            { label: "구성", value: "바디필로우 1개 + 분리형 커버 1개" },
            { label: "색상", value: "크림 아이보리 / 세이지 민트" },
            { label: "크기", value: "약 140 × 80 cm" },
            { label: "소재", value: "커버: 면 100% / 충전재: 폴리에스터 100%" },
            { label: "관리 방법", value: "커버 분리 후 단독 세탁 (찬물)" },
        ],
    },
    mk(2, "아토맘 튼살크림 150ml", "ATOPALM", "mom", "🧴", "#FBE4EA", 25500, 30000, 4.7, 193, 8, "임신 중 늘어나는 피부를 위한 보습 크림", ["2.jpg"], ["hd/1-1.jpg", "hd/1-2.jpg", "hd/1-3.jpg", "hd/1-4.jpg", "hd/1-5.jpg", "hd/1-6.jpg", "hd/1-7.jpg", "hd/1-8.jpg", "hd/1-9.jpg", "hd/1-10.jpg"], "용량", "상세 이미지 참고", { label: "엄마 케어", discount: 15 }),
    mk(3, "블룸마터니티 제로 임산부 복대", "BLOOM", "clothes", "🩱", "#FBEFE6", 18900, 45000, 4.7, 230, 7, "배를 편안하게 받쳐 주는 임산부 복대", ["1.jpg"], ["hd/3.jpg", "hd/2-1.jpg", "hd/2-2.jpg", "4.mp4", "5.mp4", "6.mp4", "7.mp4", "8.mp4", "9.mp4", "10.mp4", "hd/11-1.jpg", "hd/11-2.jpg"], "사이즈", "상세 이미지 참고", { label: "의류 · 잡화", discount: 58 }),
    mk(4, "임산부 압박밴드", "NESTEP SELECT", "clothes", "🦵", "#F4EBDD", 20000, 35000, 3.9, 108, 3, "하루 종일 가볍게 입는 종아리 슬리브", ["11.jpg", "10.jpg", "3.gif", "4.gif"], ["hd/1-1.jpg", "hd/1-2.jpg", "hd/1-3.jpg", "hd/2-1.jpg", "hd/2-2.jpg", "hd/2-3.jpg", "hd/5-1.jpg", "hd/5-2.jpg", "hd/6-1.jpg", "hd/6-2.jpg", "hd/7-1.jpg", "hd/7-2.jpg", "hd/7-3.jpg", "hd/8-1.jpg", "hd/8-2.jpg", "hd/9.jpg"], "사이즈", "상세 이미지 참고", { label: "의류 · 잡화", discount: 43 }),
    mk(5, "기능성 임산부치약 치주염 치약", "FINEFRA", "bath", "🪥", "#E9F1F8", 14900, 30000, 4.2, 210, 4, "임신 중 구강 관리를 위한 치약", ["9.webp"], ["hd/1.jpg", "hd/2.jpg", "hd/3.jpg", "hd/4.jpg", "hd/5.jpg", "hd/6.jpg", "hd/7.jpg", "hd/8.jpg"], "용량", "상세 이미지 참고", { label: "목욕 위생", discount: 26 }),
    mk(6, "제왕절개 복대 + 휴대폰 포켓", "NESTEP SELECT", "clothes", "🖤", "#EDEDED", 23900, 60000, 4.6, 170, 5, "허리를 단단하게 지지해 주는 보호대", ["1.webp", "2.webp", "3.webp", "4.webp", "5.webp", "7.webp"], [["hd/1.jpg", "hd/2.jpg"], ["hd/3.jpg", "hd/4.jpg"], ["hd/5.jpg", "hd/7.jpg"]], "사이즈", "상세 이미지 참고", { label: "의류 · 잡화", discount: 60 }),
    mk(7, "임산부 트리트먼트 세트", "SONAEL", "bath", "🧼", "#FBE4E0", 59900, 86000, 4.5, 250, 9, "촉촉하게 씻어 주는 바디워시 2종 세트", ["1.png"], ["2.gif", "3.gif", "hd/4-1.jpg", "hd/4-2.jpg", "5.gif", "7.gif", "8.gif", "9.gif", "hd/10-1.jpg", "hd/10-2.jpg", "11.gif"], "구성", "바디워시 2종", { label: "목욕 · 위생", discount: 31 }),
    mk(8, "슬림라이트 손목 보호대", "Mothersbaby", "clothes", "🤲", "#F6EEE4", 20000, 30000, 4.3, 138, 2, "가볍게 착용하는 산모 손목보호대", ["9.jpg", "7.jpg", "8.jpg"], ["hd/1.jpg", "hd/2.jpg", "hd/3.jpg", "hd/4-1.jpg", "hd/4-2.jpg", "hd/5-1.jpg", "hd/5-2.jpg", "hd/6.jpg"], "사이즈", "상세 이미지 참고", { label: "의류 · 잡화", discount: 33 }),
    mk(9, "에어 사각 방석", "NESTEP SELECT", "mom", "💺", "#EFEAE4", 19000, 24000, 4.0, 170, 6, "앉아 있는 시간을 편안하게 해 주는 방석", ["1.jpg", "4.gif", "7.gif"], ["hd/2-1.jpg", "hd/2-2.jpg", "hd/3-1.jpg", "hd/3-2.jpg", "hd/5-1.jpg", "hd/5-2.jpg", "hd/6.jpg", "hd/8-1.jpg", "hd/8-2.jpg", "hd/9.jpg"], "형태", "도넛형", { label: "엄마 케어", discount: 24 }),
    mk(10, "아기 욕조 온도 감지 논슬립 욕조", "NESTEP SELECT", "bath", "🛁", "#F4EFE4", 39800, 44200, 4.8, 98, 0, "물 온도 확인부터 미끄럼 걱정까지 덜어 주는 아기 욕조", ["hd/1-thumb.jpg"], ["hd/2-1.jpg", "hd/2-2.jpg", "hd/2-3.jpg", "hd/2-4.jpg", "hd/2-5.jpg", "hd/2-6.jpg", "hd/2-7.jpg", "hd/2-8.jpg", "hd/2-9.jpg"], "구성", "상품 이미지 참고", {
        discount: 10,
        options: [{ name: "라떼베이지", swatch: "#E6DDCF" }, { name: "그레이", swatch: "#C9CCCE" }, { name: "아이보리", swatch: "#F6F3EA" }],
        features: [
            { title: "안심하고 고르는 소재", desc: "KC 인증을 확인한 국내 생산 제품이에요." },
            { title: "미끄럼을 줄이는 논슬립 구조", desc: "바닥의 엉덩이 범퍼가 아기의 몸을 받쳐 흘러내림을 줄여 줘요." },
            { title: "온도 감지와 간편한 관리", desc: "물 온도를 확인하기 쉽고, 빠른 배수로 세척과 건조가 편해요." },
        ],
        specs: [
            { label: "상품명", value: "아기 욕조 온도 감지 논슬립 욕조" },
            { label: "브랜드", value: "NESTEP SELECT" },
            { label: "색상", value: "라떼베이지 / 그레이 / 아이보리" },
            { label: "사용 대상", value: "신생아부터 유아기까지" },
            { label: "제조국", value: "대한민국" },
            { label: "인증", value: "KC 인증 (상세 이미지의 인증 정보 참고)" },
            { label: "관리 방법", value: "사용 후 물을 비우고 부드러운 스펀지로 헹군 뒤 그늘에서 건조" },
        ],
    }),
    mk(11, "밤보드림 아이 기저귀 1박스", "NESTEP SELECT", "bath", "🧷", "#F1ECF4", 89000, 150000, 4.8, 298, 0, "밤보드림 아이 기저귀 1박스", ["hd/1-thumb.jpg"], [], "구성", "상품 이미지 참고", { discount: 15 }),
    mk(12, "데일리 모이스처 바디로션", "NESTEP SELECT", "bath", "🧴", "#F4EEE8", 25500, 30000, 4.7, 180, 0, "데일리 모이스처 바디로션", ["hd/1-thumb.jpg"], [], "구성", "상품 이미지 참고", { discount: 15 }),
    mk(13, "별빛 코튼 이중 거즈 블랭킷", "NESTEP SELECT", "sleep", "🌙", "#F7F0DC", 25600, 32000, 4.6, 130, 0, "별빛 코튼 이중 거즈 블랭킷", ["hd/1-thumb.jpg"], [], "구성", "상품 이미지 참고", { discount: 15 }),
    mk(14, "마이 퍼스트 테디 베어", "NESTEP SELECT", "gift", "🧸", "#F4EAE0", 28800, 36000, 4.2, 100, 0, "마이 퍼스트 테디 베어", ["hd/1-thumb.jpg"], [], "구성", "상품 이미지 참고", { discount: 20 }),
    mk(15, "소프트 거즈 손수건 2종", "NESTEP SELECT", "feeding", "🧺", "#EDF0E8", 16000, 20000, 4.2, 98, 0, "소프트 거즈 손수건 2종", ["hd/1-thumb.jpg"], [], "구성", "상품 이미지 참고", { discount: 20 }),
];

export const REVIEWS: Review[] = [
    { id: 1, author: "김**", rating: 5, date: "2026.11.20", title: "옆으로 누워 잘 때 훨씬 편안해요.", content: "배와 다리를 함께 받쳐주어서 밤에 뒤척이는 시간이 줄었어요.", photo: true },
    { id: 2, author: "박**", rating: 5, date: "2026.11.20", title: "색감도 예쁘고 촉감이 부드러워요.", content: "커버를 분리할 수 있어서 관리하기 편해요. 매일 잘 쓰고 있어요.", photo: true },
    { id: 3, author: "이**", rating: 5, date: "2026.11.20", title: "선물로 받았는데 만족해요.", content: "너무 푹 꺼지지 않고 적당하게 받쳐줘서 마음에 들어요.", photo: true },
    { id: 4, author: "최**", rating: 5, date: "2026.11.19", title: "사진처럼 예뻐요.", content: "자꾸만 안고 싶어요. 허리를 감싸 주니까 잠자는 시간이 편해졌어요.", photo: true },
    { id: 5, author: "정**", rating: 5, date: "2026.11.18", title: "세탁이 쉬워서 좋아요.", content: "안쪽 지퍼 덕분에 관리가 간편하고 부드러운 촉감도 만족합니다.", photo: true },
    { id: 6, author: "강**", rating: 4, date: "2026.11.17", title: "크기가 넉넉해요.", content: "생각보다 커서 놀랐지만 만족스러워요. 배송도 빨랐어요.", photo: false },
    { id: 7, author: "조**", rating: 5, date: "2026.11.15", title: "선물용으로 추천해요.", content: "선물했는데 받은 분이 정말 좋아하셨어요.", photo: true },
    { id: 8, author: "윤**", rating: 5, date: "2026.11.14", title: "탄탄하고 폭신해요.", content: "충전재가 꺼지지 않고 빵빵해요. 추천합니다.", photo: false },
    { id: 9, author: "장**", rating: 4, date: "2026.11.12", title: "가격 대비 만족해요.", content: "품질이 좋고 마감도 깔끔했어요.", photo: false },
    { id: 10, author: "임**", rating: 5, date: "2026.11.11", title: "매일 쓰고 있어요.", content: "낮에 쉴 때도 등받이로 쓰기 좋아요.", photo: true },
    { id: 11, author: "한**", rating: 5, date: "2026.11.09", title: "촉감이 정말 부드러워요.", content: "피부에 닿는 느낌이 순해서 마음에 들어요.", photo: false },
    { id: 12, author: "오**", rating: 4, date: "2026.11.07", title: "색상이 차분해요.", content: "방 분위기와 잘 어울려요.", photo: true },
    { id: 13, author: "서**", rating: 5, date: "2026.11.05", title: "재구매 의사 있어요.", content: "가족에게도 하나 더 선물하려고 해요.", photo: false },
    { id: 14, author: "신**", rating: 5, date: "2026.11.03", title: "포장이 꼼꼼했어요.", content: "깨끗하게 잘 도착했어요.", photo: false },
    { id: 15, author: "권**", rating: 4, date: "2026.11.02", title: "편하게 사용 중이에요.", content: "처음에는 낯설었는데 며칠 지나니 익숙해졌어요.", photo: false },
];

export const INQUIRIES: Inquiry[] = [
    { id: 1, answered: true, title: "커버를 따로 구매할 수 있나요?", author: "김**", date: "2026.11.23", answer: "분리형 커버는 별도 상품으로 준비 중이며, 입고 시 공지드리겠습니다." },
    { id: 2, answered: true, title: "세이지 그린 재입고 일정이 궁금해요.", author: "박**", date: "2026.11.22", answer: "입고 일정이 확정되면 상품 페이지에서 안내드릴게요." },
    { id: 3, answered: false, title: "제품 세탁 방법을 알려주세요.", author: "이**", date: "2026.11.21", answer: "" },
    { id: 4, answered: true, title: "비밀글입니다.", author: "최**", date: "2026.11.20", answer: "", secret: true },
    { id: 5, answered: true, title: "제품의 크기가 궁금해요.", author: "정**", date: "2026.11.18", answer: "상품 정보의 크기 항목을 확인해 주세요." },
    { id: 6, answered: true, title: "선물 포장이 가능한가요?", author: "강**", date: "2026.11.16", answer: "현재 별도의 선물 포장은 제공하지 않고 있어요." },
    { id: 7, answered: true, title: "출고는 얼마나 걸리나요?", author: "조**", date: "2026.11.14", answer: "결제 완료 후 영업일 기준 2~5일 정도 걸려요." },
    { id: 8, answered: true, title: "비밀글입니다.", author: "윤**", date: "2026.11.12", answer: "", secret: true },
    { id: 9, answered: true, title: "색상 교환이 가능한가요?", author: "장**", date: "2026.11.10", answer: "사용 전 상품은 교환·반품 안내에 따라 접수할 수 있어요." },
    { id: 10, answered: false, title: "건조기를 사용해도 되나요?", author: "임**", date: "2026.11.08", answer: "" },
    { id: 11, answered: true, title: "실제 색상이 사진과 비슷한가요?", author: "한**", date: "2026.11.05", answer: "화면에 따라 조금 다르게 보일 수 있어요." },
    { id: 12, answered: true, title: "출산 후에도 사용할 수 있나요?", author: "오**", date: "2026.11.02", answer: "등받이나 휴식용으로도 사용하실 수 있어요." },
];

export const formatPrice = (n: number) => `${n.toLocaleString("ko-KR")}원`;
export const discountRate = (p: Product) => p.discount ?? Math.round((1 - p.price / p.originalPrice) * 100);
export const getProduct = (id: number) => PRODUCTS.find((p) => p.id === id);
