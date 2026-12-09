"use client";

import { useState } from "react";
import Image from "next/image";

interface AuthorAvatarProps {
    imageUrl?: string | null;
    // 사진이 없거나 불러오지 못했을 때 보여 줄 글자입니다.
    fallback: string;
    sizeClass: "size-4" | "size-6" | "size-9" | "size-10";
}

export default function AuthorAvatar({ imageUrl, fallback, sizeClass }: AuthorAvatarProps) {
    const [failedImageUrl, setFailedImageUrl] = useState<string>();

    return (
        <span aria-hidden="true" className={`relative flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full bg-placeholder ${sizeClass === "size-4" ? "text-[10px]" : sizeClass === "size-6" ? "text-xs" : "text-[20px]"}`}>
            {imageUrl && imageUrl !== failedImageUrl
                ? <Image src={imageUrl} alt="" fill sizes="40px" unoptimized className="object-cover" onError={() => setFailedImageUrl(imageUrl)} />
                : fallback}
        </span>
    );
}
