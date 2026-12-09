import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import PaginationNav from '@/components/molecules/PaginationNav';
import ActivityLogTable, { type ActivityLogRow } from '@/components/organisms/ActivityLogTable';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Paginated } from '@/types';

export interface LogsIndexProps {
    logs: Paginated<ActivityLogRow>;
    daftarAksi: string[];
    aksi: string;
}

// Radix Select tidak menerima value kosong, jadi "semua" diwakili nilai khusus.
const SEMUA = 'semua';

export default function Index({ logs, daftarAksi, aksi: awal }: LogsIndexProps) {
    const [aksi, setAksi] = useState(awal || SEMUA);
    const filter = (e: FormEvent) => {
        e.preventDefault();
        router.get('/admin/log', aksi !== SEMUA ? { aksi } : {}, { preserveState: true });
    };

    return (
        <DashboardTemplate title="Log aktivitas">
            <Card className="gap-0 overflow-hidden py-0">
                <form onSubmit={filter} className="flex flex-wrap gap-2 border-b p-4">
                    <label htmlFor="aksi" className="sr-only">
                        Filter aksi
                    </label>
                    <Select value={aksi} onValueChange={setAksi}>
                        <SelectTrigger id="aksi" className="h-10! min-w-56 px-4 capitalize">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-3xl">
                            <SelectItem value={SEMUA}>Semua aksi</SelectItem>
                            {daftarAksi.map((a) => (
                                <SelectItem key={a} value={a} className="capitalize">
                                    {a.replaceAll('_', ' ')}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button type="submit" variant="secondary" className="h-10 px-5">
                        Filter
                    </Button>
                </form>
                <ActivityLogTable logs={logs.data} />
            </Card>
            <PaginationNav page={logs} />
        </DashboardTemplate>
    );
}
