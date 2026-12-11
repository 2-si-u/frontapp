import { myPageRequest } from "@/api/user/my-page.api";

export interface PrenatalRecordSummary {
    id: number;
    title: string;
    visit_date: string;
    doctor_name: string;
    hospital_name: string;
}

export interface PrenatalRecordDetail extends PrenatalRecordSummary {
    department: string;
    notes: string | null;
    test_results: string | null;
    measurements: { key: string; label: string; value: string | number; unit: string }[];
    next_visit: { title: string; scheduled_at: string } | null;
}

export const recordQueryKey = (pregnancyId: string, recordId: number) =>
    ["maternal-prenatal-records", pregnancyId, "detail", recordId];

const path = (pregnancyId: string) => `/prenatal-records/pregnancies/${encodeURIComponent(pregnancyId)}`;

export const RECORD_PAGE_SIZE = 5;

export const getPrenatalRecords = (pregnancyId: string, page: number, signal?: AbortSignal) =>
    myPageRequest<{ items: PrenatalRecordSummary[]; has_more: boolean; total: number }>(`${path(pregnancyId)}?page=${page}&size=${RECORD_PAGE_SIZE}`, { signal });

export const getPrenatalRecord = (pregnancyId: string, id: number, signal?: AbortSignal) =>
    myPageRequest<PrenatalRecordDetail>(`${path(pregnancyId)}/${id}`, { signal });
