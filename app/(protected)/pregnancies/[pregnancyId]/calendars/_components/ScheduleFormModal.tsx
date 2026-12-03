"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { CalendarDays, CheckCircle2, ChevronDown, Clock, MapPin, Pencil, Plus, Stethoscope, X } from "lucide-react";
import { myPageRequest, type CareContext } from "@/api/user/my-page.api";
import {
    createCalenderScheduleApi,
    deleteCalenderScheduleApi,
    updateCalenderScheduleApi,
} from "@/api/calender/calender.api";
import { formatDayTitle, formatTimeOption, getTodayKey, isPastTime, kstTimeValue, TIME_OPTIONS, toKstIso } from "@/lib/calender";
import type { CalenderScheduleResponseDTO, CalenderScheduleUpdateDTO } from "@/types/calender/calender.type";
import { FOCUS_RING } from "./calendarKinds";
import ModalFrame from "./ModalFrame";

const MEMO_MAX_LENGTH = 200;
const DEFAULT_TIME = "10:00";

interface ScheduleFormValues {
    title: string;
    time: string;
    place: string;
    memo: string;
    doctor: string;
}

interface ScheduleFormModalProps {
    pregnancyId: string;
    // 새 일정이면 null, 수정이면 저장된 일정(값이 미리 채워져 열립니다)
    schedule: CalenderScheduleResponseDTO | null;
    dateKey: string;
    gestation: string | null;
    onClose: () => void;
}

const fieldClass =
    "flex h-12 items-center gap-2.5 rounded-feed-lg border border-line bg-surface px-4 text-base focus-within:border-brand";
const inputClass = "min-w-0 flex-1 bg-transparent outline-none placeholder:text-mute-light";

export default function ScheduleFormModal({ pregnancyId, schedule, dateKey, gestation, onClose }: ScheduleFormModalProps) {
    const queryClient = useQueryClient();
    const isEdit = schedule !== null;
    const initialTime = schedule ? kstTimeValue(schedule.calender_schedule_time) : DEFAULT_TIME;
    const [confirmDelete, setConfirmDelete] = useState(false);

    const {
        register,
        handleSubmit,
        control,
        setError,
        formState: { errors, dirtyFields },
    } = useForm<ScheduleFormValues>({
        defaultValues: {
            title: schedule?.calender_schedule_title ?? "",
            time: initialTime,
            place: schedule?.calender_place ?? "",
            memo: schedule?.calender_schedule_memo ?? "",
            doctor: "",
        },
    });

    // 저장된 시간이 30분 간격이 아니어도 그대로 선택지에 보이도록 합니다.
    const timeOptions = useMemo(
        () => (TIME_OPTIONS.some((option) => option.value === initialTime) ? TIME_OPTIONS : [...TIME_OPTIONS, formatTimeOption(initialTime)].sort((a, b) => a.value.localeCompare(b.value))),
        [initialTime],
    );

    const memoLength = (useWatch({ control, name: "memo" }) ?? "").length;
    const doctorId = useWatch({ control, name: "doctor" });
    const care = useQuery({
        queryKey: ["my-care-context"],
        queryFn: ({ signal }) => myPageRequest<CareContext>("/pregnancies/care-context", { signal }),
        enabled: !isEdit,
    });
    const doctors = care.data?.requests.filter((item) =>
        item.pregnancy_id === Number(pregnancyId) && item.status === "APPROVED" && item.doctor_available !== false) ?? [];
    const selectedDoctor = doctors.find((item) => String(item.doctor_id) === doctorId);
    const visitPlace = selectedDoctor?.doctor_hospital.trim();

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: ["calender"] });
        queryClient.invalidateQueries({ queryKey: ["pregnancy-home"] });
        onClose();
    };

    const saveMutation = useMutation({
        mutationFn: (values: ScheduleFormValues) => {
            const time = toKstIso(dateKey, values.time);
            const title = values.title.trim();
            const place = visitPlace || values.place.trim() || null;
            const memo = values.memo.trim() || null;

            if (!schedule) {
                return createCalenderScheduleApi(pregnancyId, {
                    calender_schedule_time: time,
                    calender_schedule_title: title,
                    calender_schedule_memo: memo,
                    calender_place: place,
                    calender_push: false,
                    doctor_id: values.doctor ? Number(values.doctor) : null,
                });
            }

            // 바뀐 필드만 보냅니다. 시간을 함께 보내면 서버가 과거 시각 여부를 다시 검사하기 때문입니다.
            const dto: CalenderScheduleUpdateDTO = {};
            if (dirtyFields.title) dto.calender_schedule_title = title;
            if (dirtyFields.time) dto.calender_schedule_time = time;
            if (dirtyFields.place) dto.calender_place = place;
            if (dirtyFields.memo) dto.calender_schedule_memo = memo;
            if (Object.keys(dto).length === 0) return Promise.resolve(null);
            return updateCalenderScheduleApi(pregnancyId, schedule.id, dto);
        },
        onSuccess: handleSuccess,
    });

    const deleteMutation = useMutation({
        mutationFn: () => schedule?.reservation_id
            ? myPageRequest(`/pregnancies/${pregnancyId}/calenders/visits/${schedule.reservation_id}/cancel`, {
                method: "POST", body: JSON.stringify({ expected_version: schedule.version }),
            })
            : deleteCalenderScheduleApi(pregnancyId, schedule!.id),
        onSuccess: handleSuccess,
        onError: () => void queryClient.invalidateQueries({ queryKey: ["calender"] }),
    });

    const onSubmit = (values: ScheduleFormValues) => {
        if (!isEdit && values.doctor && !selectedDoctor) {
            setError("doctor", { message: "검진받을 의료진을 다시 선택해 주세요." });
            return;
        }
        const timeChanged = !isEdit || dirtyFields.time;
        if (timeChanged && isPastTime(toKstIso(dateKey, values.time))) {
            setError("time", { message: "일정 시간은 현재 시각 이후여야 해요." });
            return;
        }
        saveMutation.mutate(values);
    };

    const serverError = saveMutation.error?.message ?? deleteMutation.error?.message ?? null;
    const isPending = saveMutation.isPending || deleteMutation.isPending;

    if (schedule?.reservation_id) return (
        <ModalFrame label="검진 방문 일정 상세" onClose={onClose}>
            <p className="text-small font-bold text-brand-text">검진 방문 일정</p>
            <h2 className="mt-2 wrap-anywhere text-2xl font-extrabold">{schedule.calender_schedule_title}</h2>
            <dl className="mt-5 divide-y divide-line border-y border-line text-small [&>div]:grid [&>div]:grid-cols-[6.5rem_minmax(0,1fr)] [&>div]:items-start [&>div]:gap-2 [&>div]:py-3 [&_dt]:flex [&_dt]:items-center [&_dt]:gap-2 [&_dt]:text-mute [&_dd]:wrap-anywhere [&_dd]:font-semibold">
                <div>
                    <dt><CalendarDays size={16} aria-hidden="true" /> 방문 일시</dt>
                    <dd>{formatDayTitle(dateKey)} · {kstTimeValue(schedule.calender_schedule_time)}{gestation && <span className="mt-0.5 block font-normal text-mute">{gestation}</span>}</dd>
                </div>
                <div>
                    <dt><Stethoscope size={16} aria-hidden="true" /> 검진 의료진</dt>
                    <dd>{schedule.doctor_name || "등록된 정보 없음"}</dd>
                </div>
                <div>
                    <dt><MapPin size={16} aria-hidden="true" /> {schedule.calender_place || !schedule.doctor_hospital ? "방문 장소" : "소속 병원"}</dt>
                    <dd>{schedule.calender_place || schedule.doctor_hospital || "등록된 정보 없음"}</dd>
                </div>
                {typeof schedule.created_by_mother === "boolean" && <div>
                    <dt>일정 등록</dt>
                    <dd>{schedule.created_by_mother ? "내가 등록" : "의료진이 등록"}</dd>
                </div>}
            </dl>
            {schedule.calender_schedule_memo && <div className="mt-4 rounded-feed-lg bg-brand-subtle px-4 py-3 text-small">
                <p className="font-bold text-brand-text">내 메모</p>
                <p className="mt-1 whitespace-pre-wrap wrap-anywhere leading-relaxed">{schedule.calender_schedule_memo}</p>
            </div>}
            {serverError && <p role="alert" className="mt-3 text-warning">{serverError}</p>}
            {confirmDelete && <p className="mt-4 text-small text-mute">취소하면 해당 의료진의 방문 일정에도 반영돼요.</p>}
            <div className="mt-6 flex justify-end gap-4">
                <button type="button" disabled={isPending} className={FOCUS_RING} onClick={() => confirmDelete ? setConfirmDelete(false) : onClose()}>{confirmDelete ? "돌아가기" : "닫기"}</button>
                <button type="button" disabled={isPending} className={`font-bold text-warning ${FOCUS_RING}`}
                    onClick={() => confirmDelete ? deleteMutation.mutate() : setConfirmDelete(true)}>
                    {isPending ? "취소하는 중…" : confirmDelete ? "방문 일정 취소 확정" : "방문 일정 취소"}
                </button>
            </div>
        </ModalFrame>
    );

    return (
        <ModalFrame label={isEdit ? "일정 수정" : "일정 추가"} onClose={onClose}>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <h2 className="text-2xl font-extrabold">일정</h2>
                    <div className="flex items-center gap-3">
                        {dateKey === getTodayKey() && (
                            <span className="inline-flex items-center gap-1.5 rounded-pill bg-brand-subtle px-3 py-1.5 text-caption font-bold text-brand-text">
                                <CheckCircle2 size={14} aria-hidden="true" />
                                오늘
                            </span>
                        )}
                        <button type="button" onClick={onClose} aria-label="닫기" className={`text-mute hover:text-ink ${FOCUS_RING}`}>
                            <X size={22} aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <h3 className="mt-5 text-2xl font-extrabold">{formatDayTitle(dateKey)}</h3>
                <p className="mt-1.5 text-small text-mute">
                    {gestation ? `${gestation} · ` : ""}
                    {isEdit ? "일정을 수정해요" : "새 일정을 추가해요"}
                </p>

                <div className="mt-6 space-y-5">
                    <div>
                        <label htmlFor="schedule-title" className="mb-2 block text-small font-bold">
                            일정 제목 <span className="text-brand" aria-hidden="true">*</span>
                        </label>
                        <div className={`${fieldClass} ${errors.title ? "border-warning" : ""}`}>
                            <Pencil size={16} className="shrink-0 text-mute" aria-hidden="true" />
                            <input
                                id="schedule-title"
                                type="text"
                                maxLength={100}
                                placeholder="예) 정밀 초음파 검사"
                                aria-required="true"
                                aria-invalid={errors.title ? true : undefined}
                                className={inputClass}
                                {...register("title", { validate: (value) => value.trim().length > 0 || "일정 제목을 입력해 주세요." })}
                            />
                        </div>
                        {errors.title && <p role="alert" className="mt-1.5 text-caption text-warning">{errors.title.message}</p>}
                    </div>

                    <div>
                        <label htmlFor="schedule-time" className="mb-2 block text-small font-bold">
                            시간 <span className="text-brand" aria-hidden="true">*</span>
                        </label>
                        <div className={`${fieldClass} relative ${errors.time ? "border-warning" : ""}`}>
                            <Clock size={16} className="shrink-0 text-mute" aria-hidden="true" />
                            <select
                                id="schedule-time"
                                aria-required="true"
                                aria-invalid={errors.time ? true : undefined}
                                className={`${inputClass} cursor-pointer appearance-none`}
                                {...register("time", { required: "시간을 선택해 주세요." })}>
                                {timeOptions.map((option) => (
                                    <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                            </select>
                            <ChevronDown size={16} className="pointer-events-none shrink-0 text-mute" aria-hidden="true" />
                        </div>
                        {errors.time && <p role="alert" className="mt-1.5 text-caption text-warning">{errors.time.message}</p>}
                    </div>

                    {!isEdit && <div>
                        <label htmlFor="schedule-doctor" className="mb-2 block text-small font-bold">검진받을 의료진</label>
                        <div className={fieldClass}>
                            <Stethoscope size={16} className="shrink-0 text-mute" aria-hidden="true" />
                            <select id="schedule-doctor" aria-describedby="schedule-doctor-help"
                                aria-invalid={errors.doctor ? true : undefined}
                                className={`${inputClass} cursor-pointer appearance-none`} {...register("doctor")}>
                                <option value="">개인 일정으로 등록</option>
                                {doctors.map((item) => <option key={item.id} value={item.doctor_id}>{item.doctor_name} · {item.doctor_hospital}</option>)}
                            </select>
                            <ChevronDown size={16} className="pointer-events-none shrink-0 text-mute" aria-hidden="true" />
                        </div>
                        <p id="schedule-doctor-help" className="mt-2 text-caption text-mute">
                            {care.isError ? "연결된 의료진을 불러오지 못했어요." :
                                care.isLoading ? "연결된 의료진을 불러오는 중이에요." :
                                doctors.length ? "이 의료진에게 검진받으러 가는 일정이에요. 일정과 메모는 해당 의료진도 볼 수 있어요." :
                                "마이페이지에서 의료진을 연결하면 검진 방문 일정을 등록할 수 있어요."}
                        </p>
                        {errors.doctor && <p role="alert" className="mt-1.5 text-caption text-warning">{errors.doctor.message}</p>}
                    </div>}

                    <div>
                        <label htmlFor="schedule-place" className="mb-2 block text-small font-bold">방문 장소</label>
                        <div className={fieldClass}>
                            <MapPin size={16} className="shrink-0 text-mute" aria-hidden="true" />
                            {/* 검진 장소를 표시하는 동안 개인 일정에 입력한 장소는 폼에 보관합니다. */}
                            <Controller name="place" control={control} render={({ field }) => (
                                <input {...field} id="schedule-place" type="text" value={visitPlace || field.value}
                                    readOnly={Boolean(visitPlace)} maxLength={200}
                                    placeholder="병원 또는 장소를 입력해 주세요" className={inputClass} />
                            )} />
                        </div>
                        {visitPlace && <p className="mt-2 text-caption text-mute">선택한 의료진의 소속 병원이 입력됐어요.</p>}
                    </div>

                    <div>
                        <label htmlFor="schedule-memo" className="mb-2 block text-small font-bold">메모</label>
                        <div className="rounded-feed-lg border border-line bg-surface px-4 py-3 focus-within:border-brand">
                            <textarea
                                id="schedule-memo"
                                rows={3}
                                maxLength={MEMO_MAX_LENGTH}
                                placeholder="진료 때 물어볼 내용이나 준비물을 적어 두세요"
                                className="block w-full resize-none bg-transparent text-base outline-none placeholder:text-mute-light"
                                {...register("memo")}
                            />
                            <p className="mt-2 text-caption text-mute">{memoLength} / {MEMO_MAX_LENGTH}</p>
                        </div>
                    </div>
                </div>

                {serverError && <p role="alert" className="mt-4 text-small text-warning">{serverError}</p>}

                <div className="mt-6 flex gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className={`h-14 w-35 shrink-0 rounded-pill border border-brand/30 bg-surface text-base font-bold text-brand-text hover:bg-brand-subtle ${FOCUS_RING}`}>
                        취소
                    </button>
                    <button
                        type="submit"
                        disabled={isPending}
                        className={`flex h-14 flex-1 items-center justify-center gap-2 rounded-pill bg-brand text-base font-bold text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING}`}>
                        {!isEdit && <Plus size={18} aria-hidden="true" />}
                        {saveMutation.isPending ? "저장하는 중" : "일정 저장하기"}
                    </button>
                </div>

                {isEdit && (
                    <button
                        type="button"
                        disabled={isPending}
                        onClick={() => (confirmDelete ? deleteMutation.mutate() : setConfirmDelete(true))}
                        className={`mx-auto mt-4 block text-small font-bold text-warning disabled:opacity-40 ${FOCUS_RING}`}>
                        {deleteMutation.isPending ? "삭제하는 중" : confirmDelete ? "한 번 더 누르면 일정이 삭제돼요" : "이 일정 삭제"}
                    </button>
                )}
            </form>
        </ModalFrame>
    );
}
