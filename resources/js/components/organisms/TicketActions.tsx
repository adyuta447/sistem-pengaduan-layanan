import { Link, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import FormField from '@/components/molecules/FormField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { labelStatus, warnaStatus } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { Status } from '@/types';

export interface TicketActionsProps {
    /** URL dasar tiket, misalnya /tiket/TI261209K7Q2A. */
    url: string;
    status: Status;
    statuses: Status[];
    petugasId: number | null;
    petugasList: { id: number; nama: string }[];
    can: { take: boolean; updateStatus: boolean; assign: boolean };
}

/** Aksi petugas dan admin di halaman tiket. Hanya yang diizinkan server (can.*) yang tampil. */
export default function TicketActions({ url, status, statuses, petugasId, petugasList, can }: TicketActionsProps) {
    const [sibuk, setSibuk] = useState(false);
    const tugas = useForm({ petugas_id: petugasId ? String(petugasId) : '' });

    const ubahStatus = (s: Status) =>
        router.patch(`${url}/status`, { status: s }, { preserveScroll: true, onStart: () => setSibuk(true), onFinish: () => setSibuk(false) });
    const tugaskan = (e: FormEvent) => {
        e.preventDefault();
        tugas.patch(`${url}/tugaskan`, { preserveScroll: true });
    };

    return (
        <>
            {can.take && (
                <Card className="border-0 bg-sun text-ink">
                    <CardContent className="grid gap-4">
                        <p className="font-bold">Tiket ini belum ada yang menangani.</p>
                        <Button asChild variant="secondary" className="w-full">
                            <Link href={`${url}/ambil`} method="post" as="button" preserveScroll>
                                Ambil tiket
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            {can.updateStatus && (
                <Card>
                    <CardHeader>
                        <CardTitle>
                            <h2>Ubah status</h2>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        {statuses.map((s) => {
                            const kini = status === s;
                            return (
                                <Button key={s} type="button" variant={kini ? 'default' : 'outline'} onClick={() => ubahStatus(s)} disabled={kini || sibuk} className={cn(kini && warnaStatus[s], kini && 'disabled:opacity-100')}>
                                    {kini ? `Sekarang: ${labelStatus[s]}` : `Tandai ${labelStatus[s].toLowerCase()}`}
                                </Button>
                            );
                        })}
                    </CardContent>
                </Card>
            )}

            {can.assign && (
                <Card>
                    <CardContent>
                        <form onSubmit={tugaskan} className="grid gap-4">
                            <FormField id="petugas_id" label={<span className="text-base font-bold">{petugasId ? 'Ganti petugas' : 'Tugaskan petugas'}</span>} error={tugas.errors.petugas_id}>
                                <Select value={tugas.data.petugas_id} onValueChange={(v) => tugas.setData('petugas_id', v)} required>
                                    <SelectTrigger id="petugas_id" className="w-full">
                                        <SelectValue placeholder="Pilih petugas" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-3xl">
                                        {petugasList.map((p) => (
                                            <SelectItem key={p.id} value={String(p.id)}>
                                                {p.nama}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <Button type="submit" className="w-full" disabled={tugas.processing || !tugas.data.petugas_id}>
                                Simpan penugasan
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}
        </>
    );
}
