"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { myPageRequest, type CareContext } from "@/api/user/my-page.api";

export function CareTeam({ pregnancyId }: { pregnancyId: number }) {
    const care = useQuery({
        queryKey: ["my-care-context"],
        queryFn: ({ signal }) => myPageRequest<CareContext>("/pregnancies/care-context", { signal }),
    });
    const doctors = care.data?.requests.filter((row) => row.pregnancy_id === pregnancyId && row.status === "APPROVED" && row.doctor_available !== false) ?? [];
    return <section className="mt-10" aria-labelledby="care-team-heading">
        <div className="flex items-center justify-between">
            <h2 id="care-team-heading" className="text-[26px] font-bold">담당 의료진</h2>
            <Link href="/my#care-team" className="text-[20px] font-semibold text-brand-text">마이페이지에서 관리</Link>
        </div>
        {care.isPending ? <p role="status" className="mt-3 text-[20px] text-slate-600">담당 의료진을 불러오는 중이에요.</p>
            : care.isError ? <button className="mt-3 text-[20px] underline" onClick={() => void care.refetch()}>의료진 다시 불러오기</button>
            : doctors.length ? <ul className="mt-3 space-y-2">{doctors.map((row) => (
                <li key={row.id} className="rounded-xl bg-teal-50 px-4 py-3 text-[20px]"><strong>{row.doctor_name}</strong> · {row.doctor_hospital}</li>
            ))}</ul> : <p className="mt-3 text-[20px] text-slate-600">연결된 의료진이 없어요.</p>}
    </section>;
}
