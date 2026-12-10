import { useSyncExternalStore } from "react";

// "저장하기"는 이 브라우저에만 기억합니다. (서버 저장 기능은 없음)
const KEY = "nestep:saved-guides";
const listeners = new Set<() => void>();

// 저장된 글 번호 목록(JSON 문자열)을 읽습니다. 저장소를 못 쓰면 빈 목록입니다.
function read(): string {
    try {
        return localStorage.getItem(KEY) ?? "[]";
    } catch {
        return "[]";
    }
}

// 값이 바뀌면 화면을 다시 그리도록 알려 줄 대상을 등록합니다.
function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
}

// 글의 저장 여부와, 저장을 켜고 끄는 함수를 돌려줍니다.
export function useSavedGuide(id: string): [boolean, () => void] {
    const raw = useSyncExternalStore(subscribe, read, () => "[]");
    const saved = raw.includes(JSON.stringify(id));

    function toggle() {
        try {
            const ids: string[] = JSON.parse(read());
            localStorage.setItem(KEY, JSON.stringify(saved ? ids.filter((value) => value !== id) : [...ids, id]));
        } catch {
            return;
        }
        listeners.forEach((listener) => listener());
    }

    return [saved, toggle];
}
