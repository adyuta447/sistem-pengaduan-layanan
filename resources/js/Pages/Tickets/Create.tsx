import Photo from '@/components/atoms/Photo';
import TicketForm from '@/components/organisms/TicketForm';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface TicketsCreateProps {
    categories: { id: number; nama: string }[];
    sisaHariIni: number;
    batasHarian: number;
}

export default function Create({ categories, sisaHariIni, batasHarian }: TicketsCreateProps) {
    return (
        <DashboardTemplate title="Buat pengaduan">
            <div className="grid gap-6 @4xl/main:grid-cols-[1fr_320px]">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-2xl font-extrabold tracking-tight">
                            <h2>Ceritakan masalahnya</h2>
                        </CardTitle>
                        <CardDescription>Jelaskan sejelas mungkin agar petugas bisa langsung menangani.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <TicketForm categories={categories} disabled={sisaHariIni <= 0} />
                    </CardContent>
                </Card>

                <aside className="grid content-start gap-4">
                    <Card className={cn('gap-2 border-0', sisaHariIni > 0 ? 'bg-mint text-ink' : 'bg-coral text-ink')}>
                        <CardHeader>
                            <CardDescription className="font-bold text-ink">Kuota hari ini</CardDescription>
                            <CardTitle className="text-5xl font-extrabold tabular-nums">
                                {sisaHariIni}
                                <span className="text-xl">/{batasHarian}</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm">Batas pengaduan per hari untuk mencegah spam.</CardContent>
                    </Card>
                    <Photo id="1562774053-701939374585" alt="Gedung kampus" w={700} h={525} className="aspect-[4/3] w-full rounded-3xl" />
                </aside>
            </div>
        </DashboardTemplate>
    );
}
