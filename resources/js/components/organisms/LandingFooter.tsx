import { cn } from '@/lib/utils';

export interface LandingFooterProps {
    className?: string;
}

export default function LandingFooter({ className }: LandingFooterProps) {
    return (
        <footer className={cn('mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-6 py-8 text-sm text-muted-foreground', className)}>
            <p>Proyek UAS Keamanan Komputer, Kelompok 1 TMJ 3A, Politeknik Negeri Jakarta.</p>
            <p>Seluruh data adalah data simulasi. Foto dari Unsplash.</p>
        </footer>
    );
}
