import { Link, router } from '@inertiajs/react';
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import PaginationNav from '@/components/molecules/PaginationNav';
import StatCard from '@/components/molecules/StatCard';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Paginated } from '@/types';

export interface SecurityAlertRow {
    id: number;
    kode: string;
    tingkat: 'rendah' | 'sedang' | 'tinggi' | 'kritis';
    judul: string;
    deskripsi: string;
    pengguna: string;
    ip: string | null;
    path: string | null;
    status: 'baru' | 'ditinjau' | 'selesai';
    peninjau: string | null;
    waktu: string | null;
}

export interface TrendPoint {
    tanggal: string;
    label: string;
    login_gagal: number;
    akses_ditolak: number;
    ancaman: number;
    total: number;
}

export interface DefenseItem {
    nama: string;
    aktif: boolean;
    keterangan: string;
}

export interface AdminSecurityIndexProps {
    metrics: {
        loginGagal24j: number;
        aksesDitolak24j: number;
        ancaman24j: number;
        peringatanBaru: number;
        mfaUsers: number;
        totalUsers: number;
        activeUsers: number;
    };
    trend: TrendPoint[];
    logIntegrity: {
        valid: boolean;
        total: number;
        checked: number;
        broken_id: number | null;
        reason: string | null;
    };
    defenses: DefenseItem[];
    alerts: Paginated<SecurityAlertRow>;
    filters: { tingkat: string; status: string };
    levels: string[];
    statuses: string[];
}

const SEMUA = 'semua';

const warnaTingkat: Record<string, string> = {
    kritis: 'bg-coral text-ink',
    tinggi: 'bg-coral text-ink',
    sedang: 'bg-sun text-ink',
    rendah: 'bg-muted text-ink',
};

const warnaStatusAlert: Record<string, string> = {
    baru: 'bg-coral text-ink',
    ditinjau: 'bg-sun text-ink',
    selesai: 'bg-mint text-ink',
};

export default function Index({ metrics, trend, logIntegrity, defenses, alerts, filters, levels, statuses }: AdminSecurityIndexProps) {
    const [tingkat, setTingkat] = useState(filters.tingkat || SEMUA);
    const [status, setStatus] = useState(filters.status || SEMUA);

    const maxTrend = Math.max(1, ...trend.map((d) => d.total));
    const mfaPercent = metrics.totalUsers > 0 ? Math.round((metrics.mfaUsers / metrics.totalUsers) * 100) : 0;

    const terapkanFilter = (e: FormEvent) => {
        e.preventDefault();
        const params: Record<string, string> = {};
        if (tingkat !== SEMUA) params.tingkat = tingkat;
        if (status !== SEMUA) params.status = status;
        router.get('/admin/keamanan', params, { preserveState: true });
    };

    const ubahStatusAlert = (id: number, nextStatus: 'ditinjau' | 'selesai') => {
        router.patch(`/admin/keamanan/peringatan/${id}`, { status: nextStatus }, { preserveScroll: true });
    };

    return (
        <DashboardTemplate
            title="Monitoring keamanan"
            actions={
                <Button type="button" size="sm" variant="outline" onClick={() => router.post('/admin/keamanan/verifikasi-log', {}, { preserveScroll: true })}>
                    Verifikasi integritas log
                </Button>
            }
        >
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Metrik keamanan 24 jam">
                <StatCard
                    label="Peringatan aktif"
                    value={metrics.peringatanBaru}
                    note="Aktivitas mencurigakan menunggu tinjauan"
                    tone={metrics.peringatanBaru > 0 ? 'bg-coral text-ink' : 'bg-mint text-ink'}
                />
                <StatCard
                    label="Gagal login (24 jam)"
                    value={metrics.loginGagal24j}
                    note="Termasuk percobaan diblokir dan MFA gagal"
                    tone={metrics.loginGagal24j > 0 ? 'bg-sun text-ink' : 'bg-card text-card-foreground'}
                />
                <StatCard
                    label="Akses ditolak & ancaman"
                    value={metrics.aksesDitolak24j + metrics.ancaman24j}
                    note={`${metrics.aksesDitolak24j} akses 403, ${metrics.ancaman24j} indikasi payload`}
                    tone={metrics.aksesDitolak24j + metrics.ancaman24j > 0 ? 'bg-brand text-white' : 'bg-card text-card-foreground'}
                />
                <StatCard
                    label="Adopsi MFA (%)"
                    value={mfaPercent}
                    note={`${metrics.mfaUsers} dari ${metrics.totalUsers} pengguna (${metrics.activeUsers} aktif)`}
                    tone="bg-mint text-ink"
                />
            </section>

            <div className="grid gap-6 @4xl/main:grid-cols-12">
                <Card className="@4xl/main:col-span-7">
                    <CardHeader>
                        <CardTitle className="text-xl font-extrabold">Tren insiden 7 hari terakhir</CardTitle>
                        <CardDescription>Gabungan kejadian gagal autentikasi, akses ditolak (403), dan deteksi payload berbahaya.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <div className="grid grid-cols-7 items-end gap-3 pt-4">
                            {trend.map((d) => {
                                const heightPct = d.total > 0 ? Math.max(12, Math.round((d.total / maxTrend) * 100)) : 4;
                                return (
                                    <div key={d.tanggal} className="grid justify-items-center gap-2">
                                        <span className="text-xs font-bold tabular-nums">{d.total}</span>
                                        <div className="flex h-36 w-full items-end rounded-3xl bg-muted p-1.5">
                                            <div
                                                className={`w-full rounded-3xl ${d.ancaman > 0 ? 'bg-coral' : d.total > 0 ? 'bg-brand' : 'bg-line'}`}
                                                style={{ height: `${heightPct}%` }}
                                                title={`${d.label}: ${d.login_gagal} gagal login, ${d.akses_ditolak} ditolak, ${d.ancaman} ancaman`}
                                            />
                                        </div>
                                        <span className="text-xs text-muted-foreground">{d.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                <Card className={`border-0 @4xl/main:col-span-5 ${logIntegrity.valid ? 'bg-mint text-ink' : 'bg-coral text-ink'}`}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-xl font-extrabold">
                            {logIntegrity.valid ? <ShieldCheck className="size-6" aria-hidden="true" /> : <ShieldAlert className="size-6" aria-hidden="true" />}
                            Integritas rantai log
                        </CardTitle>
                        <CardDescription className="text-ink/80">Setiap entri activity_logs dirangkai menggunakan HMAC-SHA256 untuk mendeteksi manipulasi data.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <div className="rounded-3xl bg-white/85 p-5 text-ink">
                            <p className="text-lg font-extrabold">{logIntegrity.valid ? 'Rantai hash utuh' : 'Terdeteksi ketidaksesuaian log'}</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {logIntegrity.valid
                                    ? `${logIntegrity.checked} dari ${logIntegrity.total} baris log terverifikasi tanpa perubahan.`
                                    : logIntegrity.reason}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Button type="button" variant="secondary" onClick={() => router.post('/admin/keamanan/verifikasi-log', {}, { preserveScroll: true })}>
                                Periksa ulang sekarang
                            </Button>
                            <Button asChild variant="outline" className="bg-white text-ink">
                                <Link href="/admin/log">Buka log aktivitas</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="gap-0 overflow-hidden py-0">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
                    <div>
                        <h2 className="text-xl font-extrabold tracking-tight">Notifikasi & Peringatan Aktivitas Mencurigakan</h2>
                        <p className="text-sm text-muted-foreground">Otomatis dibuat saat terjadi brute-force, probing RBAC/IDOR, atau indikasi payload serangan.</p>
                    </div>
                    <form onSubmit={terapkanFilter} className="flex flex-wrap gap-2">
                        <Select value={tingkat} onValueChange={setTingkat}>
                            <SelectTrigger className="h-10! min-w-40 px-4 capitalize">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-3xl">
                                <SelectItem value={SEMUA}>Semua tingkat</SelectItem>
                                {levels.map((l) => (
                                    <SelectItem key={l} value={l} className="capitalize">
                                        {l}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger className="h-10! min-w-40 px-4 capitalize">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-3xl">
                                <SelectItem value={SEMUA}>Semua status</SelectItem>
                                {statuses.map((s) => (
                                    <SelectItem key={s} value={s} className="capitalize">
                                        {s}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button type="submit" variant="secondary" className="h-10 px-5">
                            Filter
                        </Button>
                    </form>
                </div>

                <Table>
                    <TableHeader className="bg-muted">
                        <TableRow>
                            <TableHead className="pl-5">Waktu</TableHead>
                            <TableHead>Tingkat</TableHead>
                            <TableHead>Peringatan</TableHead>
                            <TableHead className="hidden lg:table-cell">Sumber</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="pr-5 text-right">Tindakan</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {alerts.data.length ? (
                            alerts.data.map((a) => (
                                <TableRow key={a.id}>
                                    <TableCell className="py-4 pl-5 whitespace-nowrap text-xs">{a.waktu}</TableCell>
                                    <TableCell>
                                        <Badge className={`rounded-3xl border-0 font-bold capitalize ${warnaTingkat[a.tingkat] ?? 'bg-ink text-white'}`}>{a.tingkat}</Badge>
                                    </TableCell>
                                    <TableCell className="min-w-64 whitespace-normal">
                                        <p className="font-bold">{a.judul}</p>
                                        <p className="text-xs text-muted-foreground">{a.deskripsi}</p>
                                    </TableCell>
                                    <TableCell className="hidden lg:table-cell">
                                        <p className="text-xs font-semibold">{a.pengguna}</p>
                                        <p className="font-mono text-xs text-muted-foreground">{a.ip ?? '-'}</p>
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={`rounded-3xl border-0 font-bold capitalize ${warnaStatusAlert[a.status] ?? 'bg-muted text-ink'}`}>{a.status}</Badge>
                                    </TableCell>
                                    <TableCell className="pr-5">
                                        <div className="flex justify-end gap-2">
                                            {a.status === 'baru' && (
                                                <Button type="button" size="sm" variant="outline" onClick={() => ubahStatusAlert(a.id, 'ditinjau')}>
                                                    Tinjau
                                                </Button>
                                            )}
                                            {a.status !== 'selesai' && (
                                                <Button type="button" size="sm" variant="secondary" onClick={() => ubahStatusAlert(a.id, 'selesai')}>
                                                    Selesai
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                    Belum ada peringatan keamanan yang tercatat.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>
            <PaginationNav page={alerts} />

            <Card>
                <CardHeader>
                    <CardTitle className="text-xl font-extrabold">Status lapisan keamanan aplikasi</CardTitle>
                    <CardDescription>Kontrol autentikasi, otorisasi, dan keamanan aplikasi yang aktif di Laravel 13.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                    {defenses.map((d) => (
                        <div key={d.nama} className="flex items-start gap-3 rounded-3xl bg-muted p-4">
                            <CheckCircle2 className={`mt-0.5 size-5 shrink-0 ${d.aktif ? 'text-brand' : 'text-muted-foreground'}`} aria-hidden="true" />
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="font-bold">{d.nama}</p>
                                    <Badge className={`rounded-3xl border-0 text-xs font-bold ${d.aktif ? 'bg-mint text-ink' : 'bg-sun text-ink'}`}>
                                        {d.aktif ? 'Aktif' : 'Opsional'}
                                    </Badge>
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground">{d.keterangan}</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </DashboardTemplate>
    );
}
