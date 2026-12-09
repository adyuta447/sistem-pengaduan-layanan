import { Link } from '@inertiajs/react';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface StatCardProps {
    label: string;
    value: number;
    note: string;
    /** Kelas warna solid kartu, misalnya "bg-sun text-ink". */
    tone?: string;
    /** Bila diisi, kartu menjadi tautan filter. */
    href?: string;
    data?: Record<string, string>;
    active?: boolean;
}

export default function StatCard({ label, value, note, tone = 'bg-card text-card-foreground', href, data, active = false }: StatCardProps) {
    const isi = (
        <Card className={cn('h-full gap-3 border-0 py-5 transition-[translate] duration-300', tone, href && 'group-hover:-translate-y-1', active && 'outline-4 outline-offset-2 outline-ink')}>
            <CardHeader className="px-5">
                <CardDescription className="font-bold text-current">{label}</CardDescription>
                <CardTitle className="text-4xl font-extrabold tracking-tight tabular-nums">{value}</CardTitle>
            </CardHeader>
            <CardFooter className="px-5 text-sm opacity-90">{note}</CardFooter>
        </Card>
    );
    if (!href) return isi;
    return (
        <Link href={href} data={data} preserveState aria-pressed={active} className="group block rounded-3xl">
            {isi}
        </Link>
    );
}
