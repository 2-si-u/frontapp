import type { PHOTO_SIZES } from "@/lib/community/postContent";

// 본문에 끼워 넣는 항목의 종류입니다.
export type PostMediaKind = "photo" | "video" | "place";

// 값이 없으면 원본 크기입니다(본문보다 크면 본문 폭에 맞춥니다).
export type PostPhotoSize = (typeof PHOTO_SIZES)[number];

// 값이 없으면 가운데 정렬입니다.
export type PostPhotoAlign = "left" | "right";

export type PostContentBlock =
    | { type: "text"; text: string }
    | { type: "media"; kind: PostMediaKind; index: number; size?: PostPhotoSize; align?: PostPhotoAlign };
