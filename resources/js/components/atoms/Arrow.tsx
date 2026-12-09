import { cn } from '@/lib/utils';

export interface ArrowProps {
    className?: string;
}

/** Panah dekoratif; bergeser saat tombol atau tautan induknya di-hover (lihat .arrow di app.css). */
export default function Arrow({ className }: ArrowProps) {
    return (
        <span className={cn('arrow', className)} aria-hidden="true">
            →
        </span>
    );
}
