import { create } from "zustand";
import { combine } from "zustand/middleware";

// 로그인 안내 창의 상태. redirectPath 가 있으면 창이 열려 있고, 로그인 후 그 경로로 돌아옵니다.
const useLoginPromptStore = create(
    combine(
        { redirectPath: null as string | null },
        (set) => ({
            open: (redirectPath: string) => set({ redirectPath }),
            close: () => set({ redirectPath: null }),
        }),
    ),
);

export default useLoginPromptStore;
