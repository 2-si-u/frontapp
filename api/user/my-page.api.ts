import type { ApiResponseDTO } from "@/types/common/common.type";

export interface PregnancySummary {
    id: number;
    names: string[];
    active: boolean;
    status: string;
    days: number | null;
    due_date: string | null;
    created_at: string;
    ended_on: string | null;
    reference_date: string;
}

export interface MyDashboardData {
    user_profile_image_url: string | null;
    profile: {
        user_name: string; user_nickname: string; user_email: string; user_phone: string;
        user_birth: string; user_provider: string; user_created_at: string; user_code: string;
    };
    pregnancies: PregnancySummary[];
    guardians: { id: number; name: string; names: string[]; approved: boolean; approved_at: string | null }[];
    linked: { id: number; name: string; approved_at: string | null; pregnancy: PregnancySummary }[];
}

export interface CareDoctor { id: number; doctor_name: string; doctor_hospital: string }
export interface CareContext {
    requests: (CareDoctor & {
        doctor_id: number;
        doctor_available?: boolean;
        pregnancy_id: number;
        status: string;
        approved_at: string | null;
    })[];
}

export async function myPageRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");
    if (!base) throw new Error("백엔드 연결 주소를 확인해 주세요.");
    const headers = new Headers(options.headers);
    if (typeof options.body === "string") headers.set("Content-Type", "application/json");
    const response = await fetch(base + path, { ...options, headers, credentials: "include", cache: "no-store" });
    const result: ApiResponseDTO<T> & { detail?: unknown } = await response.json();
    if (!response.ok || !result.success) {
        throw new Error(typeof result.detail === "string" ? result.detail : "요청을 처리하지 못했어요.");
    }
    return result.data as T;
}

export function saveProfileImage(file: File) {
    // 브라우저가 multipart의 경계값을 붙이도록 Content-Type을 직접 지정하지 않습니다.
    const form = new FormData();
    form.append("file", file);
    return myPageRequest<{ user_profile_image_url: string }>("/users/me/dashboard/profile-image", {
        method: "PUT", body: form,
    });
}
