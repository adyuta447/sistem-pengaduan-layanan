import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import StatusBadge from '@/components/atoms/StatusBadge';
import type { TicketComment } from '@/components/molecules/CommentBubble';
import DefinitionList from '@/components/molecules/DefinitionList';
import CommentThread from '@/components/organisms/CommentThread';
import TicketActions from '@/components/organisms/TicketActions';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Status, TicketRow } from '@/types';

export interface TicketsShowProps {
    ticket: TicketRow & { deskripsi: string; pemohon: string; petugas_id: number | null; diperbarui: string; comments: TicketComment[] };
    can: { comment: boolean; take: boolean; updateStatus: boolean; assign: boolean };
    statuses: Status[];
    petugasList: { id: number; nama: string }[];
}

export default function Show({ ticket, can, statuses, petugasList }: TicketsShowProps) {
    const url = `/tiket/${ticket.nomor_tiket}`;

    return (
        <DashboardTemplate
            title={ticket.nomor_tiket}
            actions={
                <Button asChild variant="outline" size="sm">
                    <Link href="/tiket">
                        <ArrowLeft aria-hidden="true" />
                        <span className="hidden sm:inline">Daftar tiket</span>
                    </Link>
                </Button>
            }
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <h2 className="min-w-0 text-2xl font-extrabold tracking-tight sm:text-3xl">{ticket.judul}</h2>
                <StatusBadge status={ticket.status} className="px-4 py-1.5 text-sm" />
            </div>

            <div className="grid gap-6 @4xl/main:grid-cols-[1fr_320px]">
                <div className="grid content-start gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-bold text-muted-foreground">
                                <h3>Deskripsi</h3>
                            </CardTitle>
                        </CardHeader>
                        {/* React meng-escape teks secara otomatis (N03); baris baru dipertahankan lewat CSS. */}
                        <CardContent className="leading-relaxed whitespace-pre-line">{ticket.deskripsi}</CardContent>
                    </Card>
                    <CommentThread comments={ticket.comments} action={`${url}/komentar`} canReply={can.comment} />
                </div>

                <aside className="grid content-start gap-6">
                    <Card>
                        <CardContent>
                            <DefinitionList
                                items={[
                                    ['Kategori', ticket.kategori],
                                    ['Pemohon', ticket.pemohon],
                                    ['Petugas', ticket.petugas_nama ?? 'Belum ditugaskan'],
                                    ['Dibuat', ticket.dibuat],
                                    ['Diperbarui', ticket.diperbarui],
                                ]}
                            />
                        </CardContent>
                    </Card>
                    <TicketActions url={url} status={ticket.status} statuses={statuses} petugasId={ticket.petugas_id} petugasList={petugasList} can={can} />
                </aside>
            </div>
        </DashboardTemplate>
    );
}
