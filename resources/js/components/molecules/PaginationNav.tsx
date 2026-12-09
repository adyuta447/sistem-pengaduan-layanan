import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { Paginated } from '@/types';

export interface PaginationNavProps {
    page: Paginated<unknown>;
}

/** Label dari Laravel berupa "&laquo; Previous"; diganti teks biasa agar tidak perlu HTML mentah. */
const label = (l: string, i: number, n: number) => (i === 0 ? 'Sebelumnya' : i === n - 1 ? 'Berikutnya' : l);

export default function PaginationNav({ page }: PaginationNavProps) {
    if (page.last_page <= 1) return null;
    return (
        <nav className="flex flex-wrap gap-2" aria-label="Halaman">
            {page.links.map((l, i) =>
                l.url ? (
                    <Button key={i} asChild variant={l.active ? 'secondary' : 'outline'} size="sm">
                        <Link href={l.url} preserveScroll aria-current={l.active ? 'page' : undefined}>
                            {label(l.label, i, page.links.length)}
                        </Link>
                    </Button>
                ) : (
                    <span key={i} className="px-3 py-1.5 text-sm font-medium text-muted-foreground">
                        {label(l.label, i, page.links.length)}
                    </span>
                ),
            )}
        </nav>
    );
}
