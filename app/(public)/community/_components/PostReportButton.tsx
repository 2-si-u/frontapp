"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Siren, TriangleAlert } from "lucide-react";
import { fetchServerPost } from "@/api/community/community.api";
import { reportCommunityPost, type PostReportReason } from "@/api/community/postInteraction.api";
import { FOCUS_RING } from "@/constants/community/feed";
import useRequestError from "@/hooks/community/useRequestError";

interface PostReportButtonProps {
    postId: string;
}

const REASONS: { value: PostReportReason; label: string; hint: string }[] = [
    { value: "MEDICAL_MISINFO", label: "의학적 허위정보", hint: "근거 없는 복용 권유, 잘못된 의료 정보" },
    { value: "ADVERTISING", label: "광고 · 홍보", hint: "판매 유도, 반복 홍보 글" },
    { value: "ABUSE", label: "비방 · 혐오", hint: "특정인·기관에 대한 인신공격, 혐오 표현" },
    { value: "PRIVACY", label: "개인정보 노출", hint: "실명, 연락처 등 개인정보가 드러난 글" },
    { value: "ETC", label: "기타", hint: "그 밖의 운영 정책 위반" },
];

// 다른 회원의 글에만 보이는 신고 버튼입니다. 접수된 신고는 운영자가 검토합니다.
export default function PostReportButton({ postId }: PostReportButtonProps) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState<PostReportReason | null>(null);
    const [note, setNote] = useState("");
    const [done, setDone] = useState(false);
    const showError = useRequestError(postId);

    // PostOwnerActions 와 같은 키라 요청은 한 번만 나갑니다.
    const isMine = useQuery({
        queryKey: ["community", "mine", postId],
        queryFn: async () => (await fetchServerPost(postId, true))?.isMine ?? false,
        staleTime: 0,
        gcTime: 0,
    });

    const report = useMutation({
        mutationFn: () => reportCommunityPost(postId, reason!, note.trim()),
        onSuccess: () => setDone(true),
        onError: (error) => {
            setOpen(false);
            showError(error);
        },
    });

    if (isMine.isPending || isMine.data) return null;

    const close = () => {
        if (report.isPending) return;
        setOpen(false);
        if (done) {
            setReason(null);
            setNote("");
            setDone(false);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className={`ml-auto flex items-center gap-1.5 rounded-feed-sm hover:text-warning ${FOCUS_RING}`}
            >
                <Siren aria-hidden="true" className="size-3.5" />
                신고
            </button>
            {open && (
                <ReportDialog onClose={close}>
                    {done ? (
                        <div className="text-center">
                            <p className="text-[20px] font-bold">신고가 접수되었어요</p>
                            <p className="mt-2 text-[20px] leading-6 text-mute">
                                운영자가 내용을 확인한 뒤 처리할게요.
                                <br />
                                같은 글은 한 번만 신고할 수 있어요.
                            </p>
                            <button
                                type="button"
                                onClick={close}
                                className={`mt-6 h-12 w-full rounded-2xl bg-brand font-bold text-white hover:bg-brand-hover ${FOCUS_RING}`}
                            >
                                확인
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                if (reason) report.mutate();
                            }}
                        >
                            <h2 className="text-[20px] font-bold">게시글 신고</h2>
                            <p className="mt-1 text-[20px] text-mute">신고 사유를 선택해 주세요. 신고자는 작성자에게 공개되지 않아요.</p>
                            <fieldset className="mt-5 space-y-2">
                                <legend className="sr-only">신고 사유</legend>
                                {REASONS.map((item) => (
                                    <label
                                        key={item.value}
                                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 ${reason === item.value ? "border-brand bg-brand-subtle" : "border-line"}`}
                                    >
                                        <input
                                            type="radio"
                                            name="report-reason"
                                            value={item.value}
                                            checked={reason === item.value}
                                            onChange={() => setReason(item.value)}
                                            className="mt-1 accent-brand"
                                        />
                                        <span>
                                            <span className="block text-[20px] font-bold">{item.label}</span>
                                            <span className="mt-0.5 block text-[20px] text-mute">{item.hint}</span>
                                        </span>
                                    </label>
                                ))}
                            </fieldset>
                            <label className="mt-4 block text-[20px] font-bold" htmlFor="report-note">
                                상세 내용 <span className="font-normal text-mute-light">(선택)</span>
                            </label>
                            <textarea
                                id="report-note"
                                rows={3}
                                maxLength={500}
                                value={note}
                                onChange={(event) => setNote(event.target.value)}
                                placeholder="운영자가 판단하는 데 도움이 되는 내용을 적어 주세요."
                                className="mt-2 w-full resize-none rounded-2xl border border-line px-4 py-3 text-[20px] outline-none focus:border-brand"
                            />
                            <p
                                id="report-warning"
                                className="mt-4 flex gap-2 rounded-2xl bg-surface-alt px-4 py-3 text-[20px] leading-7 text-mute"
                            >
                                <TriangleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-warning" />
                                <span>
                                    허위 신고나 같은 회원을 반복해서 신고하는 등 신고 기능을 악용하면 운영 정책에 따라 커뮤니티 이용이
                                    제한될 수 있어요.
                                </span>
                            </p>
                            <div className="mt-5 flex gap-2">
                                <button
                                    type="button"
                                    onClick={close}
                                    className={`h-12 flex-1 rounded-2xl border border-line font-bold text-mute hover:text-ink ${FOCUS_RING}`}
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    aria-describedby="report-warning"
                                    disabled={!reason || report.isPending}
                                    className={`h-12 flex-1 rounded-2xl bg-brand font-bold text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING}`}
                                >
                                    {report.isPending ? "접수 중…" : "신고하기"}
                                </button>
                            </div>
                        </form>
                    )}
                </ReportDialog>
            )}
        </>
    );
}

// 배경 클릭 · Esc 로 닫히고, 열려 있는 동안 본문 스크롤을 막습니다.
function ReportDialog({ onClose, children }: { onClose: () => void; children: ReactNode }) {
    const dialogRef = useRef<HTMLDivElement>(null);
    // 입력할 때마다 포커스가 대화상자로 튀지 않게, 닫기 함수는 ref 로 들고 효과는 한 번만 실행합니다.
    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    });

    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeRef.current();
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
            previouslyFocused?.focus();
        };
    }, []);

    return (
        <div
            className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-ink/40 p-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeRef.current();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="게시글 신고"
                tabIndex={-1}
                className="max-h-[calc(100dvh-3rem)] w-110 max-w-full overflow-y-auto rounded-3xl border border-line bg-surface p-6 text-left text-ink outline-none sm:p-8"
            >
                {children}
            </div>
        </div>
    );
}
