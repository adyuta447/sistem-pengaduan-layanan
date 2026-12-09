import StatCard from '@/components/molecules/StatCard';
import { labelStatus, warnaStatus } from '@/lib/status';
import type { Status } from '@/types';

export interface SectionCardsProps {
    counts: Record<Status, number>;
    /** Status yang sedang difilter; kartunya diberi garis tepi. */
    active: Status | null;
}

const catatan: Record<Status, string> = {
    baru: 'Menunggu ditangani petugas',
    diproses: 'Sedang dikerjakan',
    selesai: 'Masalah sudah beres',
};

/** Ringkasan jumlah tiket per status (pola "SectionCards" dashboard-01). Tiap kartu sekaligus filter. */
export default function SectionCards({ counts, active }: SectionCardsProps) {
    const urutan: Status[] = ['baru', 'diproses', 'selesai'];
    return (
        <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-3">
            {urutan.map((s) => (
                <StatCard
                    key={s}
                    label={labelStatus[s]}
                    value={counts[s]}
                    note={catatan[s]}
                    tone={warnaStatus[s]}
                    href="/tiket"
                    data={active === s ? {} : { status: s }}
                    active={active === s}
                />
            ))}
        </div>
    );
}
