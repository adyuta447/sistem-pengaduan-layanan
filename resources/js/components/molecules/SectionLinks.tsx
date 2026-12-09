import { cn } from '@/lib/utils';

export interface SectionLink {
    href: string;
    label: string;
}

export interface SectionLinksProps {
    links: SectionLink[];
    className?: string;
    linkClassName?: string;
}

/** Tautan ke bagian di halaman yang sama (anchor), dengan garis bawah tergambar saat hover. */
export default function SectionLinks({ links, className, linkClassName }: SectionLinksProps) {
    return (
        <ul className={cn('flex items-center gap-7 text-sm font-bold', className)}>
            {links.map((l) => (
                <li key={l.href}>
                    <a href={l.href} className={cn('draw inline-block py-3', linkClassName)}>
                        {l.label}
                    </a>
                </li>
            ))}
        </ul>
    );
}
