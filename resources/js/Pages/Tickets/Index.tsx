import { Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import PaginationNav from '@/components/molecules/PaginationNav';
import SearchForm from '@/components/molecules/SearchForm';
import SectionCards from '@/components/organisms/SectionCards';
import TicketTable from '@/components/organisms/TicketTable';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Paginated, Status, TicketRow } from '@/types';

export interface TicketsIndexProps {
    tickets: Paginated<TicketRow>;
    counts: Record<Status, number>;
    filters: { status: Status | null; q: string };
    canCreate: boolean;
}

const judul = { pemohon: 'Tiket saya', petugas: 'Antrean dan tiket saya', admin: 'Semua tiket' };

export default function Index({ tickets, counts, filters, canCreate }: TicketsIndexProps) {
    const user = usePage().props.auth.user!;
    const aktif = filters.status;
    const cari = (q: string) => router.get('/tiket', { ...(aktif ? { status: aktif } : {}), ...(q ? { q } : {}) }, { preserveState: true });

    return (
        <DashboardTemplate
            title={judul[user.role]}
            actions={
                canCreate && (
                    <Button asChild size="sm">
                        <Link href="/tiket/baru">
                            <Plus aria-hidden="true" />
                            <span className="hidden sm:inline">Buat pengaduan</span>
                            <span className="sm:hidden">Baru</span>
                        </Link>
                    </Button>
                )
            }
        >
            <p className="font-semibold text-muted-foreground">Halo, {user.nama}</p>
            <SectionCards counts={counts} active={aktif} />

            <Card className="gap-0 overflow-hidden py-0">
                <SearchForm id="q" label="Cari tiket" placeholder="Cari nomor tiket atau judul" defaultValue={filters.q} onSearch={cari} className="border-b p-4">
                    {(aktif || filters.q) && (
                        <Button asChild variant="outline" className="h-10">
                            <Link href="/tiket">Reset</Link>
                        </Button>
                    )}
                </SearchForm>
                <TicketTable tickets={tickets.data} role={user.role} />
            </Card>

            <PaginationNav page={tickets} />
        </DashboardTemplate>
    );
}
