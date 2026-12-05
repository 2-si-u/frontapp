import type { PostMediaKind, PostPhotoAlign, PostPhotoSize } from "@/types/community/postContent.type";

// 본문에 놓인 첨부 하나입니다. key 는 저장된 첨부와 새로 고른 파일을 구분하는 값입니다.
export interface EditorMedia {
    kind: PostMediaKind;
    key: string;
    // 사진에서만 씁니다.
    size?: PostPhotoSize;
    align?: PostPhotoAlign;
}

// 글 → 첨부 → 글 순서가 반복됩니다. texts 는 항상 media 보다 한 개 많습니다.
export interface EditorContent {
    texts: string[];
    media: EditorMedia[];
}

// 글 입력란에서 마지막으로 커서가 있던 자리입니다.
export interface EditorCursor {
    index: number;
    position: number;
}
