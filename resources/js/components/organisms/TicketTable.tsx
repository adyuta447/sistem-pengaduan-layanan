import { Link } from '@inertiajs/react';
import StatusBadge from '@/components/atoms/StatusBadge';
import EmptyState from '@/components/molecules/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Role, TicketRow } from '@/types';

export interface TicketTableProps {
    tickets: TicketRow[];
    role: Role;
}

export default function TicketTable({ tickets, role }: TicketTableProps) {
    if (!tickets.length) {
        return (
            <EmptyState
                title="Belum ada tiket di sini."
                body={role === 'pemohon' ? 'Ada kendala layanan TI? Kirim pengaduan pertama Anda.' : 'Tiket yang sesuai filter akan muncul di sini.'}
            />
        );
    }
    return (
        <Table>
            <TableHeader className="bg-muted">
                <TableRow>
                    <TableHead className="pl-5">Tiket</TableHead>
                    {role !== 'pemohon' && <TableHead className="hidden lg:table-cell">Pemohon</TableHead>}
                    <TableHead className="hidden md:table-cell">Petugas</TableHead>
                    <TableHead className="hidden sm:table-cell">Dibuat</TableHead>
                    <TableHead className="pr-5 text-right">Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {tickets.map((t) => (
                    // Seluruh baris bisa diklik: tautan judul direntangkan menutupi baris (after:absolute).
                    <TableRow key={t.nomor_tiket} className="relative hover:bg-muted">
                        <TableCell className="py-4 pl-5 whitespace-normal sm:w-1/2">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                                <span className="ticket-no">{t.nomor_tiket}</span>
                                <Badge className="rounded-3xl border-0 bg-ink text-white">{t.kategori}</Badge>
                                {role === 'petugas' && !t.petugas_nama && <Badge className="rounded-3xl border-0 bg-coral text-ink">Belum diambil</Badge>}
                            </div>
                            <Link href={`/tiket/${t.nomor_tiket}`} className="mt-1 line-clamp-2 text-base font-bold after:absolute after:inset-0 after:rounded-3xl hover:underline">
                                {t.judul}
                            </Link>
                        </TableCell>
                        {role !== 'pemohon' && <TableCell className="hidden lg:table-cell">{t.pemohon_nama}</TableCell>}
                        <TableCell className="hidden md:table-cell">{t.petugas_nama ?? <span className="text-muted-foreground">Belum ada</span>}</TableCell>
                        <TableCell className="hidden text-muted-foreground sm:table-cell">{t.dibuat}</TableCell>
                        <TableCell className="pr-5 text-right">
                            <StatusBadge status={t.status} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
