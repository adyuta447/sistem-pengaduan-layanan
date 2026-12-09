import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export interface ActivityLogRow {
    id: number;
    aksi: string;
    keterangan: string;
    pengguna: string;
    ip: string | null;
    waktu: string;
}

export interface ActivityLogTableProps {
    logs: ActivityLogRow[];
}

const merah = 'bg-coral text-ink';
// Kejadian keamanan (gagal, diblokir, ditolak, ancaman) selalu coral agar menonjol saat audit.
const warna: Record<string, string> = {
    login_gagal: merah,
    login_diblokir: merah,
    login_akun_nonaktif: merah,
    mfa_gagal: merah,
    akun_nonaktif_akses: merah,
    pengaduan_ditolak: merah,
    akses_ditolak: merah,
    ancaman_terdeteksi: merah,
    mfa_dinonaktifkan: 'bg-sun text-ink',
    mfa_direset_admin: 'bg-sun text-ink',
    sesi_kedaluwarsa: 'bg-sun text-ink',
    penugasan: 'bg-brand text-white',
    tiket_diambil: 'bg-brand text-white',
    status_diubah: 'bg-sun text-ink',
    login: 'bg-mint text-ink',
    login_mfa: 'bg-mint text-ink',
    mfa_diaktifkan: 'bg-mint text-ink',
    password_diubah: 'bg-mint text-ink',
    peringatan_ditinjau: 'bg-brand text-white',
    integritas_log_diperiksa: 'bg-mint text-ink',
};

export default function ActivityLogTable({ logs }: ActivityLogTableProps) {
    return (
        <Table>
            <TableHeader className="bg-muted">
                <TableRow>
                    <TableHead className="pl-5">Waktu</TableHead>
                    <TableHead>Aksi</TableHead>
                    <TableHead>Keterangan</TableHead>
                    <TableHead>Pengguna</TableHead>
                    <TableHead className="pr-5">IP</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {logs.length ? (
                    logs.map((l) => (
                        <TableRow key={l.id}>
                            <TableCell className="py-4 pl-5">{l.waktu}</TableCell>
                            <TableCell>
                                <Badge className={`rounded-3xl border-0 font-bold ${warna[l.aksi] ?? 'bg-ink text-white'}`}>{l.aksi.replaceAll('_', ' ')}</Badge>
                            </TableCell>
                            <TableCell className="min-w-64 whitespace-normal">{l.keterangan}</TableCell>
                            <TableCell>{l.pengguna}</TableCell>
                            <TableCell className="pr-5 font-mono text-xs">{l.ip}</TableCell>
                        </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                            Belum ada aktivitas.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}
