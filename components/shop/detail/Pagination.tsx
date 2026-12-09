import { cn } from "@/lib/utils";

interface PaginationProps {
    label: string;
    page: number;
    pages: number;
    onChange: (page: number) => void;
}

export default function Pagination({ label, page, pages, onChange }: PaginationProps) {
    if (pages <= 1) return null;
    return (
        <nav aria-label={label} className="mt-12 flex justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" aria-current={page === n ? "page" : undefined} onClick={() => onChange(n)}
                    className={cn("size-8 rounded-full text-[20px]", page === n ? "bg-bs-mint font-bold text-white" : "text-bs-sub hover:bg-bs-cream")}>{n}</button>
            ))}
        </nav>
    );
}
