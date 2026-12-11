"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronRight, Search, Stethoscope } from "lucide-react";
import { myPageRequest, type CareContext, type CareDoctor, type CareHospital, type PregnancySummary } from "@/api/user/my-page.api";
import Pagination from "@/components/common/Pagination";
import { formatFullDate } from "@/lib/format";

const DOCTORS_PER_PAGE = 2; // 연결된 의료진을 한 번에 보여 주는 수

export const field = "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-[20px]";
export const action = "rounded-full bg-primary px-5 py-3 text-[20px] font-bold text-[#062344] disabled:opacity-50";
export const connectionAction = "h-12 shrink-0 rounded-full border border-transparent bg-primary px-5 text-[20px] font-bold text-[#062344] enabled:hover:brightness-95 disabled:cursor-default disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-600";

export default function DoctorConnection({ pregnancies }: { pregnancies: PregnancySummary[] }) {
    const [search, setSearch] = useState("");
    const [settledKeyword, setSettledKeyword] = useState("");
    const [hospital, setHospital] = useState<CareHospital>();
    const [doctor, setDoctor] = useState("");
    const [selectedPregnancy, setSelectedPregnancy] = useState<number>();
    const [connectedPage, setConnectedPage] = useState(1);
    const client = useQueryClient();
    const pregnancy = pregnancies.find((item) => item.id === selectedPregnancy) ?? pregnancies[0];
    const keyword = search.trim();
    const searchingHospitals = Boolean(keyword) && !hospital;
    const canSearchHospitals = searchingHospitals && settledKeyword === keyword;

    useEffect(() => {
        if (!searchingHospitals) return;
        const timer = setTimeout(() => setSettledKeyword(keyword), 250);
        return () => clearTimeout(timer);
    }, [keyword, searchingHospitals]);

    const hospitals = useQuery({
        queryKey: ["care-hospitals", canSearchHospitals ? keyword : ""],
        queryFn: ({ signal }) => myPageRequest<CareHospital[]>(`/pregnancies/care-hospitals?query=${encodeURIComponent(keyword)}`, { signal }),
        enabled: canSearchHospitals,
        staleTime: 300_000,
    });
    const doctors = useQuery({
        queryKey: ["my-doctors", hospital?.id],
        queryFn: ({ signal }) => myPageRequest<CareDoctor[]>(`/pregnancies/doctors?hospital_id=${hospital?.id}`, { signal }),
        enabled: Boolean(hospital),
    });
    const context = useQuery({
        queryKey: ["my-care-context"],
        queryFn: ({ signal }) => myPageRequest<CareContext>("/pregnancies/care-context", { signal }),
        enabled: pregnancies.length > 0,
    });
    const request = useMutation({
        mutationFn: ({ pregnancyId, doctorId }: { pregnancyId: number; doctorId: number }) =>
            myPageRequest(`/pregnancies/${pregnancyId}/care-requests`, { method: "POST", body: JSON.stringify({ doctor_id: doctorId }) }),
        onSuccess: () => client.invalidateQueries({ queryKey: ["my-care-context"] }),
    });
    const matches = hospitals.data ?? [];
    const connected = context.data?.requests.filter((item) => item.status === "APPROVED") ?? [];
    const pending = context.data?.requests.filter((item) => item.status === "PENDING") ?? [];
    const connectedPages = Math.max(1, Math.ceil(connected.length / DOCTORS_PER_PAGE));
    const currentConnectedPage = Math.min(connectedPage, connectedPages); // 목록이 줄어도 빈 페이지가 남지 않게 맞춘다
    const visibleConnected = connected.slice((currentConnectedPage - 1) * DOCTORS_PER_PAGE, currentConnectedPage * DOCTORS_PER_PAGE);

    return <div className="space-y-4">
        {pregnancies.length > 1 && <label className="block text-[20px] font-bold">연결할 임신
            <select className={field} value={pregnancy?.id} onChange={(event) => { setSelectedPregnancy(Number(event.target.value)); request.reset(); }}>
                {pregnancies.map((item) => <option key={item.id} value={item.id}>{item.names.join(", ") || "임신 기록"} ({item.created_at.slice(0, 10)})</option>)}
            </select>
        </label>}
        <form className="grid items-end gap-6 md:grid-cols-[1.15fr_1fr_auto]" onSubmit={(event) => {
            event.preventDefault();
            if (pregnancy && doctors.data?.some((item) => String(item.id) === doctor))
                request.mutate({ pregnancyId: pregnancy.id, doctorId: Number(doctor) });
        }}>
            <div className="relative">
                <label htmlFor="hospital-search" className="mb-2 block text-[20px] font-bold">병원 검색</label>
                <Search aria-hidden className="absolute bottom-3.5 left-4 size-5 text-slate-500" />
                <input id="hospital-search" className={field + " pl-11"} placeholder="병원 이름 또는 주소를 입력해 주세요" value={search} maxLength={100}
                    onChange={(event) => { setSearch(event.target.value); setHospital(undefined); setDoctor(""); request.reset(); }} />
                {searchingHospitals && !hospitals.isError && <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                    {hospitals.isPending ? <li className="p-4 text-[20px]" role="status">병원을 검색하는 중이에요.</li> : matches.length ? matches.map((item) => <li key={item.id}>
                        <button type="button" className="w-full px-4 py-2 text-left hover:bg-teal-50 focus:bg-teal-50"
                            onClick={() => { setHospital(item); setSearch(item.hospital_name); }}>
                            <strong className="block text-[20px]">{item.hospital_name}</strong><span className="text-[20px] text-slate-500">{item.hospital_address}</span>
                        </button>
                    </li>) : <li className="p-4 text-[20px]">일치하는 병원이 없어요.</li>}
                </ul>}
            </div>
            <div>
                <label htmlFor="care-doctor" className="mb-2 block text-[20px] font-bold">담당 의사 선택</label>
                <div className="relative">
                    <select id="care-doctor" className={field + " appearance-none pr-11 font-normal forced-colors:appearance-auto"}
                        disabled={!hospital || !doctors.data?.length}
                        value={doctor} onChange={(event) => { setDoctor(event.target.value); request.reset(); }}>
                        <option value="">{!hospital ? "병원을 먼저 선택해 주세요" : doctors.isFetching ? "의료진을 불러오는 중…" : doctors.isError ? "의료진 조회 실패" : doctors.data?.length ? "담당 의사를 선택해 주세요" : "연결 가능한 의료진이 없어요"}</option>
                        {doctors.data?.map((item) => <option key={item.id} value={item.id}>{item.doctor_name}</option>)}
                    </select>
                    <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 forced-colors:hidden" />
                </div>
            </div>
            <button className={connectionAction} disabled={!pregnancy || !doctor || request.isPending}>연결 요청 보내기</button>
        </form>
        {!pregnancy && <p className="text-[20px] text-slate-600">의료진 연결을 요청하려면 먼저 임신을 등록해 주세요.</p>}
        {((searchingHospitals && hospitals.isError) || doctors.isError || request.isError) && <p role="alert" className="text-[20px] text-red-700">{(request.error ?? hospitals.error ?? doctors.error)?.message}</p>}
        {request.isSuccess && <p role="status" className="text-[20px] text-teal-700">의료진에게 연결 요청을 보냈어요.</p>}
        <section aria-labelledby="connected-doctors" className="mt-6 border-t border-slate-100 pt-6">
            {/* 보호자 관리와 같은 좌우 2열: 왼쪽 연결된 의료진, 오른쪽 연결 요청 중인 의료진 */}
            <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-3">
                    <h3 id="connected-doctors" className="text-xl font-bold">
                        연결된 의료진 <span className="text-[20px] text-teal-700">{connected.length}</span>
                    </h3>
                    {context.isError ? (
                        <div className="flex flex-wrap items-center gap-3 text-[20px] text-red-700">
                            <p role="alert">연결된 의료진을 불러오지 못했어요.</p>
                            <button type="button" className="font-semibold underline" onClick={() => void context.refetch()}>다시 시도</button>
                        </div>
                    ) : context.isLoading ? (
                        <p role="status" className="text-[20px] text-slate-600">연결된 의료진을 불러오는 중이에요.</p>
                    ) : connected.length ? visibleConnected.map((item) => {
                        const babyNames = pregnancies.find((record) => record.id === item.pregnancy_id)?.names.join(", ");
                        const approvedDate = item.approved_at && formatFullDate(item.approved_at);
                        const body = (
                            <>
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-100 text-teal-800">
                                    <Stethoscope aria-hidden className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-bold">{item.doctor_name} 의료진</p>
                                    {item.doctor_available === false && <p className="mt-1 text-[20px] text-slate-600">현재 연결 불가</p>}
                                    <p className="mt-1 text-[20px] text-slate-600">{item.doctor_hospital}</p>
                                    {(babyNames || approvedDate) && <p className="mt-1 text-[20px] text-slate-600">
                                        {[babyNames, approvedDate && `${approvedDate} 연결`].filter(Boolean).join(" · ")}
                                    </p>}
                                </div>
                            </>
                        );
                        const boxClass = "flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4";
                        // 병원 정보가 있으면 누르면 주변 의료기관 지도에서 그 병원의 위치와 정보를 보여 준다.
                        return item.hospital_id ? (
                            <Link key={item.id} href={`/facilities?hospital=${item.hospital_id}`}
                                aria-label={`${item.doctor_hospital} 위치와 정보 보기`}
                                className={`${boxClass} hover:border-primary hover:bg-teal-50/40 focus-visible:outline-2 focus-visible:outline-primary`}>
                                {body}
                                <ChevronRight aria-hidden className="size-5 shrink-0 text-teal-800" />
                            </Link>
                        ) : <div key={item.id} className={boxClass}>{body}</div>;
                    }) : (
                        <div className="grid min-h-36 place-items-center rounded-2xl border border-slate-200 bg-white p-6 text-center text-[20px] font-semibold text-slate-600">
                            진행 중인 임신에 연결된 의료진이 없어요.
                        </div>
                    )}
                    {connectedPages > 1 && (
                        <Pagination page={currentConnectedPage} totalPages={connectedPages} onChange={setConnectedPage} visiblePages={3} />
                    )}
                </div>
                <div className="space-y-3">
                    <h3 className="text-xl font-bold">
                        연결 요청 중 <span className="text-[20px] text-teal-700">{pending.length}</span>
                    </h3>
                    {pending.length ? pending.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-100 text-teal-800">
                                <Stethoscope aria-hidden className="size-5" />
                            </span>
                            <div>
                                <p className="font-bold">{item.doctor_name} 의료진</p>
                                <p className="mt-1 text-[20px] text-slate-600">{item.doctor_hospital}</p>
                                <p className="mt-1 text-[20px] text-slate-600">{item.doctor_available === false ? "현재 연결 불가" : "수락 대기"}</p>
                            </div>
                        </div>
                    )) : (
                        <div className="grid min-h-36 place-items-center rounded-2xl border border-slate-200 bg-white p-6 text-center text-[20px] font-semibold text-slate-600">
                            연결 요청 중인 의료진이 없어요.
                        </div>
                    )}
                </div>
            </div>
        </section>
    </div>;
}
