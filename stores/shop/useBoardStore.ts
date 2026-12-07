import { create } from "zustand";
import { combine, createJSONStorage, persist } from "zustand/middleware";
import { MyInquiry, MyReview } from "@/types/shop/shop.type";

// 내가 작성한 리뷰·상품 문의. 주문 내역과 같이 sessionStorage 에 저장한다.
const useBoardStore = create(
    persist(
        combine({ reviews: [] as MyReview[], inquiries: [] as MyInquiry[] }, (set) => ({
            // 사진 때문에 저장 공간이 넘치면 되돌리고 false 를 돌려준다.
            addReview: (review: MyReview) => {
                try {
                    set((s) => ({ reviews: [review, ...s.reviews] }));
                    return true;
                } catch {
                    set((s) => ({ reviews: s.reviews.filter((r) => r.id !== review.id) }));
                    return false;
                }
            },
            addInquiry: (inquiry: MyInquiry) => {
                try {
                    set((s) => ({ inquiries: [inquiry, ...s.inquiries] }));
                    return true;
                } catch {
                    set((s) => ({ inquiries: s.inquiries.filter((q) => q.id !== inquiry.id) }));
                    return false;
                }
            },
        })),
        {
            name: "babyshop-board",
            storage: createJSONStorage(() => sessionStorage),
            // 서버 렌더와 어긋나지 않도록 StoreHydration 에서 직접 불러온다.
            skipHydration: true,
        },
    ),
);

export default useBoardStore;
