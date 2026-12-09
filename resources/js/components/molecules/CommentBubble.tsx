import { cn } from '@/lib/utils';

export interface TicketComment {
    id: number;
    isi: string;
    nama: string;
    role: string;
    mine: boolean;
    waktu: string;
}

export interface CommentBubbleProps {
    comment: TicketComment;
}

export default function CommentBubble({ comment: c }: CommentBubbleProps) {
    return (
        <article className={cn('max-w-[85%] rounded-3xl p-5', c.mine ? 'justify-self-end bg-brand text-white' : 'bg-muted')}>
            <p className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-xs', c.mine ? 'text-white/85' : 'text-muted-foreground')}>
                <span className="font-bold">{c.nama}</span>
                <span className="font-semibold capitalize">{c.role}</span>
                <span>{c.waktu}</span>
            </p>
            {/* React meng-escape teks secara otomatis (N03); baris baru dipertahankan lewat CSS. */}
            <p className="mt-2 whitespace-pre-line">{c.isi}</p>
        </article>
    );
}
