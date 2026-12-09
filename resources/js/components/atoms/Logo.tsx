import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export interface LogoProps {
    href?: string;
    /** Teks putih untuk latar gelap (sidebar). */
    inverted?: boolean;
    /** Sembunyikan teks, tampilkan logo saja. */
    compact?: boolean;
    className?: string;
}

export default function Logo({ href = '/', inverted = false, compact = false, className }: LogoProps) {
    return (
        <Link href={href} className={cn('group inline-flex items-center gap-3 font-extrabold tracking-tight', className)}>
            {/* Logo resmi Politeknik Negeri Jakarta (sumber: id.wikipedia.org, hak cipta PNJ). */}
            <img
                src="/logo-pnj.png"
                alt="Logo Politeknik Negeri Jakarta"
                width={44}
                height={44}
                className="size-11 shrink-0 transition-[rotate,scale] duration-300 ease-[var(--ease-out-expo)] group-hover:-rotate-6 group-hover:scale-110 group-focus-visible:-rotate-6 group-active:scale-95"
            />
            {!compact && (
                <span className="leading-tight">
                    Layanan TI
                    <br />
                    <span className={cn('text-xs font-semibold', inverted ? 'text-white/70' : 'text-muted-foreground')}>Kampus PNJ</span>
                </span>
            )}
        </Link>
    );
}
