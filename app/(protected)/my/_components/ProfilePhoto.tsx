"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Camera, UserRound } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveProfileImage, type MyDashboardData } from "@/api/user/my-page.api";
import useAuthStore from "@/stores/useAuthStore";

const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const acceptedFiles = [...allowedTypes, ".jpg", ".jpeg", ".png", ".webp"].join(",");
const maxImageBytes = 5 * 1024 * 1024;
const button = "rounded-full border border-slate-200 px-5 py-2 text-[20px] font-bold enabled:cursor-pointer disabled:cursor-default disabled:opacity-40";

export default function ProfilePhoto({ savedUrl }: { savedUrl: string | null }) {
    const fileInputId = useId();
    const queryClient = useQueryClient();

    // 아직 저장하지 않은 파일과 미리보기 주소를 함께 보관합니다.
    const [selection, setSelection] = useState<{ file: File; url: string } | null>(null);
    const [error, setError] = useState("");
    const [failedImageUrl, setFailedImageUrl] = useState<string>();
    const displayUrl = selection?.url ?? savedUrl;

    // 파일을 교체하거나 미리보기를 닫으면 브라우저 메모리를 정리합니다.
    useEffect(() => {
        return () => { if (selection) URL.revokeObjectURL(selection.url); };
    }, [selection]);

    // 저장 결과로 기존 사진을 갱신하고 선택 상태를 비웁니다.
    const upload = useMutation({
        mutationFn: ({ file }: { file: File; sessionVersion: number }) => saveProfileImage(file),
        onSuccess: ({ user_profile_image_url }, { sessionVersion }) => {
            const auth = useAuthStore.getState();
            if (!auth.user || auth.sessionVersion !== sessionVersion) return;
            auth.setUser({ ...auth.user, user_profile_image_url });
            queryClient.setQueryData<MyDashboardData>(["my-dashboard"], (previous) =>
                previous ? { ...previous, user_profile_image_url } : previous);
            setSelection(null);
        },
        onError: () => {
            setSelection(null);
        },
    });

    function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (!file) return;
        upload.reset();
        setError("");
        setSelection(null);
        if (file.size > maxImageBytes) {
            setError("프로필 사진은 5MB까지 올릴 수 있어요.");
            return;
        }
        // 브라우저의 형식 정보가 비어 있어도 지원하는 확장자는 미리볼 수 있게 합니다.
        if (!allowedTypes.includes(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
            setError("JPG·PNG·WEBP 형식의 사진을 선택해 주세요.");
            return;
        }
        setSelection({ file, url: URL.createObjectURL(file) });
    }

    function cancelPhoto() {
        // 미리보기만 비우면 서버에 저장된 기존 이미지가 다시 표시됩니다.
        setSelection(null);
        setError("");
        upload.reset();
    }

    const canChange = Boolean(selection) && !upload.isPending;
    return <div className="mb-5 flex flex-col items-center">
        <div className="relative">
            <div className="relative grid size-32 place-items-center overflow-hidden rounded-full border-4 border-primary bg-brand-subtle text-primary">
                {displayUrl && displayUrl !== failedImageUrl
                    ? <Image key={displayUrl} src={displayUrl} alt="프로필 사진" fill sizes="128px" unoptimized className="object-cover" onError={() => {
                        if (selection) {
                            setSelection(null);
                            setError("선택한 사진을 열 수 없어요. 다른 파일을 선택해 주세요.");
                        } else {
                            setFailedImageUrl(displayUrl);
                        }
                    }} />
                    : <UserRound aria-hidden className="size-14" />}
            </div>
            <input id={fileInputId} type="file" accept={acceptedFiles} disabled={upload.isPending}
                className="peer sr-only" aria-label="프로필 사진 선택" onChange={selectPhoto} />
            <label htmlFor={fileInputId} title="프로필 사진 선택"
                className="absolute -right-1 bottom-0 grid size-11 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#062344] text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:cursor-wait">
                <Camera aria-hidden className="size-4" />
            </label>
        </div>
        <div className="mt-3 flex gap-2">
            <button type="button" className={button + " bg-[#062344] text-white"} disabled={!canChange}
                onClick={() => {
                    if (selection) upload.mutate({ file: selection.file, sessionVersion: useAuthStore.getState().sessionVersion });
                }}>{upload.isPending ? "저장 중…" : "저장"}</button>
            <button type="button" className={button} disabled={!canChange} onClick={cancelPhoto}>취소</button>
        </div>
        {(error || upload.error) && <p role="alert" className="mt-2 text-[20px] text-red-700">{error || upload.error?.message}</p>}
        {upload.isSuccess && <p role="status" className="sr-only">프로필 사진을 저장했어요.</p>}
    </div>;
}
