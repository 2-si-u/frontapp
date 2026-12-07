import { create } from "zustand";

export type CalendarNavigationRequest = {
    id: number;
    pregnancyId: string;
    date: string;
};

type CalendarNavigationState = {
    pending: CalendarNavigationRequest | null;
    request: (pregnancyId: string, date: string) => void;
    consume: (id: number) => void;
};

let requestId = 0;

// 알림을 연 탭에서 다음 캘린더 화면에 날짜를 한 번 전달합니다.
export const useCalendarNavigationStore = create<CalendarNavigationState>((set) => ({
    pending: null,
    request: (pregnancyId, date) => set({ pending: { id: ++requestId, pregnancyId, date } }),
    consume: (id) => set((state) => state.pending?.id === id ? { pending: null } : state),
}));
