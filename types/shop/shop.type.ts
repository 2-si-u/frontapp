export type CategoryKey = "all" | "mom" | "clothes" | "feeding" | "sleep" | "bath" | "play" | "gift";

export interface Category {
    key: CategoryKey;
    label: string;
    emoji: string;
    tint: string;
}

export interface ProductOption {
    name: string;
    swatch: string;
}

export interface Product {
    id: number;
    name: string;
    brand: string;
    // 목록 카드에 브랜드 대신 보여줄 분류 문구
    label?: string;
    // 시안의 할인율이 가격 계산값과 다를 때 지정
    discount?: number;
    category: Exclude<CategoryKey, "all">;
    emoji: string;
    tint: string;
    price: number;
    originalPrice: number;
    rating: number;
    reviewCount: number;
    inquiryCount: number;
    summary: string;
    images: string[];
    // 문자열 하나는 한 줄 전체 폭, 배열은 같은 줄에 나란히 배치(양 끝 정렬)
    detailImages: (string | string[])[];
    options: ProductOption[];
    features: { title: string; desc: string }[];
    specs: { label: string; value: string }[];
}

export interface Review {
    id: number;
    author: string;
    rating: number;
    date: string;
    title: string;
    content: string;
    photo: boolean;
}

export interface Inquiry {
    id: number;
    answered: boolean;
    title: string;
    author: string;
    date: string;
    answer: string;
    // 비밀글은 내용을 펼치지 않는다
    secret?: boolean;
}

export interface CartItem {
    productId: number;
    option: string;
    quantity: number;
}

export interface ShippingInfo {
    name: string;
    phone: string;
    address: string;
    request: string;
}

export interface Order {
    number: string;
    items: CartItem[];
    shipping: ShippingInfo;
    total: number;
    point: number;
    payment: string;
}
