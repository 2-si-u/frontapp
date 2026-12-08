"use client"

import { checkDuplicationNicknameApi } from "@/api/auth/auth.api";
import { JoinAdditionalRequestDTO } from "@/types/user/user.type";
import { useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import CalendarPopup from "@/components/common/CalendarPopup";

const inputClass =
    "h-15 w-full rounded-xl border border-[#e3e5e8] bg-white px-5 text-[17px] tracking-[-0.3px] text-[#111] outline-none placeholder:text-[#a0a3a8] focus:border-primary"
const labelClass = "mb-2.5 flex items-center gap-1 text-[17px] font-bold tracking-[-0.3px] text-[#111]"
const hintClass = "mt-2 text-[16px] tracking-[-0.3px] text-[#8a8a8a]"
const errorClass = "mt-2 text-[14px] tracking-[-0.3px] text-red-500"

const Required = () => <span className="text-primary">*</span>

// "YYYY.MM.DD" 입력값을 달력에 표시할 Date로 바꾼다 (존재하지 않는 날짜면 null)
const parseBirth = (value: string) => {
    const m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value ?? "")
    if (!m) return null
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
    const date = new Date(y, mo - 1, d)
    return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d ? date : null
}

// 실제 존재하는 날짜이고 오늘 이전인지 검사한다
const isValidBirth = (value: string) => {
    const m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value)
    if (!m) return false
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
    const date = new Date(y, mo - 1, d)
    const exists = date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d
    return exists && y >= 1900 && date <= new Date()
}

// 숫자만 남긴 뒤 하이픈을 넣는다 (010-1234-5678, 011-123-4567, 02-123-4567, 02-1234-5678)
const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "")
    if (digits.startsWith("02")) {
        const d = digits.slice(0, 10)
        if (d.length <= 2) return d
        if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`
        if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`
        return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6)}`
    }
    const d = digits.slice(0, 11)
    if (d.length <= 3) return d
    if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`
    if (d.length <= 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`
}

// 닉네임 중복 확인 상태 (JoinContainer가 가입 버튼 활성화 여부를 판단할 때도 사용)
export type NicknameStatus = "idle" | "checking" | "available" | "duplicated" | "error"

interface JoinAdditionalProps {
    nicknameStatus: NicknameStatus
    onNicknameStatusChange: (status: NicknameStatus) => void
}

// 추가정보 입력란 (폼 상태는 JoinContainer의 FormProvider에서 공유)
export default function JoinAdditional({ nicknameStatus, onNicknameStatusChange }: JoinAdditionalProps) {

    const {
        register,
        trigger,
        getValues,
        setValue,
        watch,
        formState: { errors }
    } = useFormContext<JoinAdditionalRequestDTO>()

    const [calOpen, setCalOpen] = useState(false)
    const birthWrapRef = useRef<HTMLDivElement>(null)

    // 달력 바깥을 클릭하거나 바깥 요소로 포커스가 이동하면 달력을 닫는다
    useEffect(() => {
        if (!calOpen) return
        const closeIfOutside = (e: Event) => {
            if (!birthWrapRef.current?.contains(e.target as Node)) setCalOpen(false)
        }
        document.addEventListener("pointerdown", closeIfOutside)
        document.addEventListener("focusin", closeIfOutside)
        return () => {
            document.removeEventListener("pointerdown", closeIfOutside)
            document.removeEventListener("focusin", closeIfOutside)
        }
    }, [calOpen])

    const pickBirth = (d: Date) => {
        const pad = (n: number) => String(n).padStart(2, "0")
        setValue("userBirth", `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, { shouldValidate: true })
        setCalOpen(false)
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const nicknameRegex = /^[가-힣a-zA-Z0-9]{2,10}$/;

    // 닉네임 형식을 먼저 검사한 뒤 서버에 중복 여부를 묻는다
    const onCheckNickname = async () => {
        const valid = await trigger("userNickname")
        if (!valid) {
            onNicknameStatusChange("idle")
            return
        }

        const nickname = getValues("userNickname")
        onNicknameStatusChange("checking")
        try {
            const available = await checkDuplicationNicknameApi(nickname)
            // 확인하는 동안 닉네임이 바뀌었으면 이전 결과는 버린다
            if (getValues("userNickname") !== nickname) return
            onNicknameStatusChange(available ? "available" : "duplicated")
        } catch {
            if (getValues("userNickname") !== nickname) return
            onNicknameStatusChange("error")
        }
    }

    return (
        <div className="flex flex-col gap-7">
            {/* 이메일 (소셜 로그인 계정 이메일, 변경 불가) */}
            <div>
                <label className={labelClass} htmlFor="userEmail">이메일</label>
                <div className="relative">
                    <input
                        id="userEmail"
                        type="text"
                        className="h-15 w-full cursor-not-allowed rounded-xl border border-[#e3e5e8] bg-[#f4f5f7] px-5 pr-32 text-[17px] tracking-[-0.3px] text-[#8a8a8a] outline-none"
                        placeholder="이메일을 입력하세요."
                        readOnly
                        {...register("userEmail", {
                            required: true,
                            pattern: {
                                value: emailRegex,
                                message: "이메일 양식에 맞게 입력해주세요."
                            }
                        })}
                    />
                    <span className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1 rounded-full bg-[#e8eaed] px-3 py-1.5 text-[15px] font-medium text-[#777]">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V7Z" />
                        </svg>
                        변경 불가
                    </span>
                </div>
                {errors?.userEmail?.type === "required" && (
                    <p className={errorClass}>이메일을 입력하세요.</p>
                )}
                {errors?.userEmail?.type === "pattern" && (
                    <p className={errorClass}>이메일 양식에 맞게 입력해주세요.</p>
                )}
                {!errors?.userEmail && (
                    <p className={hintClass}>소셜 로그인 계정의 이메일은 변경할 수 없어요.</p>
                )}
            </div>

            {/* 이름 */}
            <div>
                <label className={labelClass} htmlFor="userName">이름 <Required /></label>
                <input
                    id="userName"
                    type="text"
                    className={inputClass}
                    placeholder="이름을 입력해 주세요"
                    {...register("userName", {
                        required: true,
                    })}
                />
                {errors?.userName?.type === "required" && (
                    <p className={errorClass}>이름을 입력해주세요.</p>
                )}
            </div>

            {/* 생년월일 (직접 입력 불가, 달력에서만 선택) */}
            <div>
                <label className={labelClass} htmlFor="userBirth">생년월일 <Required /></label>
                <div ref={birthWrapRef} className="relative">
                    <input
                        id="userBirth"
                        type="text"
                        readOnly
                        autoComplete="off"
                        onClick={() => setCalOpen((prev) => !prev)}
                        className={`${inputClass} cursor-pointer pr-14`}
                        placeholder="YYYY.MM.DD"
                        {...register("userBirth", {
                            required: true,
                            validate: isValidBirth,
                        })}
                    />
                    <button
                        type="button"
                        aria-label="달력에서 생년월일 선택"
                        aria-expanded={calOpen}
                        onClick={() => setCalOpen((prev) => !prev)}
                        className={`absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer hover:text-[#333] ${calOpen ? "text-primary" : "text-[#6b6f76]"}`}
                    >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3" y="5" width="18" height="16" rx="3" />
                            <path d="M3 10h18M8 3v4M16 3v4" />
                        </svg>
                    </button>
                    {calOpen && (
                        <div className="absolute top-17 right-0 z-10">
                            <CalendarPopup selected={parseBirth(watch("userBirth"))} onSelect={pickBirth} />
                        </div>
                    )}
                </div>
                {errors?.userBirth?.type === "required" ? (
                    <p className={errorClass}>생년월일을 입력해주세요.</p>
                ) : errors?.userBirth ? (
                    <p className={errorClass}>올바른 생년월일을 입력해 주세요.</p>
                ) : (
                    <p className={hintClass}>달력에서 생년월일을 선택해 주세요.</p>
                )}
            </div>

            {/* 닉네임 */}
            <div>
                <label className={labelClass} htmlFor="userNickname">닉네임 <Required /></label>
                <div className="flex gap-2.5">
                    <input
                        id="userNickname"
                        type="text"
                        className={inputClass}
                        placeholder="커뮤니티에서 사용할 닉네임"
                        {...register("userNickname", {
                            required: true,
                            pattern: nicknameRegex,
                            // 닉네임을 바꾸면 이전 중복 확인 결과는 무효가 된다
                            onChange: () => onNicknameStatusChange("idle"),
                        })}
                    />
                    <button
                        type="button"
                        onClick={onCheckNickname}
                        disabled={nicknameStatus === "checking"}
                        className="h-15 shrink-0 cursor-pointer rounded-xl border border-primary bg-white px-6 text-[17px] font-bold tracking-[-0.3px] text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {nicknameStatus === "checking" ? "확인 중" : "중복 확인"}
                    </button>
                </div>
                {errors?.userNickname ? (
                    <p className={errorClass}>
                        {errors.userNickname.type === "required"
                            ? "닉네임을 입력해주세요."
                            : errors.userNickname.type === "unchecked"
                                ? "닉네임 중복 확인을 해주세요."
                                : "2~10자의 한글, 영문, 숫자만 사용할 수 있어요."}
                    </p>
                ) : nicknameStatus === "available" ? (
                    <p className="mt-2 text-[14px] tracking-[-0.3px] text-primary">
                        사용 가능한 닉네임입니다.
                    </p>
                ) : nicknameStatus === "duplicated" ? (
                    <p className={errorClass}>이미 사용 중인 닉네임입니다.</p>
                ) : nicknameStatus === "error" ? (
                    <p className={errorClass}>중복 확인에 실패했어요. 잠시 후 다시 시도해 주세요.</p>
                ) : (
                    <p className={hintClass}>2~10자의 한글, 영문, 숫자만 사용할 수 있어요.</p>
                )}
            </div>

            {/* 전화번호 */}
            <div>
                <label className={labelClass} htmlFor="userPhone">전화번호 <Required /></label>
                <input
                    id="userPhone"
                    type="text"
                    inputMode="numeric"
                    className={inputClass}
                    placeholder="010-1234-5678"
                    maxLength={13}
                    {...register("userPhone", {
                        required: true,
                        // 숫자 이외의 문자는 제거하고 자리에 맞춰 하이픈을 자동으로 넣는다
                        onChange: (e) => setValue("userPhone", formatPhone(e.target.value), { shouldValidate: true }),
                    })}
                />
                {errors?.userPhone?.type === "required" ? (
                    <p className={errorClass}>휴대폰 번호를 입력해주세요.</p>
                ) : (
                    <p className={hintClass}>숫자만 입력하면 하이픈(-)이 자동으로 들어가요.</p>
                )}
            </div>
        </div>
    );
}
