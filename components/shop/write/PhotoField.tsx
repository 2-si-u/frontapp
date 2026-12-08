"use client";

import { ChangeEvent, Dispatch, SetStateAction } from "react";
import { X } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

const MAX_PHOTOS = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_SIDE = 800;
const TYPES = ["image/jpeg", "image/png"];

// 저장 공간을 아끼도록 긴 변 800px 의 JPEG 로 줄인다.
async function shrink(file: File) {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext("2d")!;
    // 투명한 PNG 가 검게 변하지 않도록 흰 바탕을 깐다.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return canvas.toDataURL("image/jpeg", 0.75);
}

export default function PhotoField({ photos, onChange }: { photos: string[]; onChange: Dispatch<SetStateAction<string[]>> }) {
    const showToast = useBabyshopStore((s) => s.showToast);

    const add = async (e: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = "";
        const valid = files.filter((f) => TYPES.includes(f.type) && f.size <= MAX_BYTES);
        if (valid.length < files.length) showToast("JPG, PNG 형식의 10MB 이하 사진만 첨부할 수 있어요.");
        else if (photos.length + valid.length > MAX_PHOTOS) showToast("사진은 최대 5장까지 첨부할 수 있어요.");
        try {
            const added = await Promise.all(valid.slice(0, MAX_PHOTOS - photos.length).map(shrink));
            onChange((prev) => [...prev, ...added].slice(0, MAX_PHOTOS));
        } catch {
            showToast("사진을 불러오지 못했어요.");
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            {photos.length > 0 && (
                <ul className="flex gap-3">
                    {photos.map((src, i) => (
                        <li key={i} className="relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src} alt={`첨부 사진 ${i + 1}`} className="h-28 w-30 rounded-2xl object-cover" />
                            <button type="button" aria-label={`첨부 사진 ${i + 1} 삭제`} onClick={() => onChange((prev) => prev.filter((_, n) => n !== i))}
                                className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-black/60 text-white">
                                <X className="size-3.5" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {photos.length < MAX_PHOTOS && (
                <label className="flex h-28 w-30 cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#00BFA5] bg-[#CCF1EA] transition hover:brightness-95 focus-within:ring-2 focus-within:ring-[#00BFA5]/40">
                    <span className="text-[28px] leading-7 text-[#00BFA5]" aria-hidden="true">+</span>
                    <span className="mt-1.5 text-[20px] text-[#7C8B87]">사진 추가</span>
                    <input type="file" accept={TYPES.join(",")} multiple onChange={add} className="sr-only" />
                </label>
            )}
            <div className="text-[20px] leading-6 text-[#7C8B87]">
                <p className="mb-2 text-[20px] font-bold text-[#263D37]">사진은 최대 5장까지 첨부할 수 있어요.</p>
                <p>JPG, PNG · 파일당 10MB 이하</p>
                <p>개인정보가 포함된 사진은 첨부하지 마세요.</p>
            </div>
        </div>
    );
}
