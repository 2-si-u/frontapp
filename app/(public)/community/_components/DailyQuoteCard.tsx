interface DailyQuoteCardProps {
    message: string;
}

export default function DailyQuoteCard({ message }: DailyQuoteCardProps) {
    return (
        <section className="rounded-feed-lg bg-quote-bg px-[17px] pt-3.5 pb-[15px]">
            <h2 className="text-[20px] font-bold text-ink">☀ 오늘의 한마디</h2>
            <p className="mt-3 min-h-10 text-[20px] leading-7 whitespace-pre-line text-mute">{message}</p>
        </section>
    );
}
