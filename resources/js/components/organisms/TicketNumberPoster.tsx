import TightText from '@/components/atoms/TightText';

export interface TicketNumberPosterProps {
    contohNomor: string;
}

export default function TicketNumberPoster({ contohNomor }: TicketNumberPosterProps) {
    // Nomor dipecah jadi tiga bagian yang masing-masing diberi arti.
    const segmen: [string, string, string][] = [
        [contohNomor.slice(0, 2), 'Kode layanan TI', 'text-brand'],
        [contohNomor.slice(2, 8), 'Tanggal laporan: tahun, bulan, hari', 'text-ink'],
        [contohNomor.slice(8), 'Lima karakter acak, jadi nomor tidak bisa ditebak', 'text-ink'],
    ];

    return (
        <section className="poster mx-auto max-w-7xl px-6 py-20 lg:py-32" aria-labelledby="nomor-judul">
            <div className="grid gap-4 lg:grid-cols-12">
                <h2 id="nomor-judul" className="text-l-fluid font-extrabold tracking-tight lg:col-span-5" data-split>
                    <TightText>Setiap laporan punya nomor sendiri.</TightText>
                </h2>
                <p className="max-w-md text-muted-foreground lg:col-span-4 lg:col-start-9 lg:self-end" data-reveal>
                    Contoh di bawah ini adalah nomor yang kamu dapat kalau melapor hari ini. Simpan nomornya untuk memantau tiket.
                </p>
            </div>
            <div className="mt-12 flex flex-col gap-y-5 sm:flex-row sm:flex-nowrap sm:items-start sm:gap-x-[0.25em] lg:mt-16">
                {segmen.map(([teks, label, warna]) => (
                    <div key={label} className="min-w-0">
                        <p className={`display poster__no ticket-no ${warna}`} data-decode aria-label={teks}>
                            {teks}
                        </p>
                        <p className="mt-3 border-t-2 border-ink pt-2 text-sm font-semibold sm:mt-4 sm:pt-3"><span className="block max-w-[16rem]">{label}</span></p>
                    </div>
                ))}
            </div>
        </section>
    );
}
