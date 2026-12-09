import { Head, Link, usePage } from '@inertiajs/react';
import SkipLink from '@/components/atoms/SkipLink';

// Halaman error sebagai slip tiket: nomornya adalah alamat yang dibuka, statusnya adalah masalahnya.
const isi: Record<number, { judul: string; pesan: string; status: string; bidang: string }> = {
    403: { judul: 'Akses ditolak', pesan: 'Akun Anda tidak punya hak untuk membuka halaman ini. Percobaan ini tercatat di log aktivitas.', status: 'Ditolak', bidang: 'bg-coral' },
    404: { judul: 'Halaman tidak ditemukan', pesan: 'Alamat ini tidak ada di sistem. Mungkin salah ketik, atau tiketnya memang tidak pernah dibuat.', status: 'Tidak ada', bidang: 'bg-sun' },
    419: { judul: 'Sesi kedaluwarsa', pesan: 'Halaman terlalu lama dibiarkan terbuka. Muat ulang lalu coba lagi.', status: 'Kedaluwarsa', bidang: 'bg-brand' },
    429: { judul: 'Terlalu banyak permintaan', pesan: 'Tunggu sebentar sebelum mencoba lagi.', status: 'Ditahan', bidang: 'bg-brand' },
    500: { judul: 'Terjadi kesalahan', pesan: 'Ada yang tidak beres di server. Coba lagi beberapa saat lagi.', status: 'Gangguan', bidang: 'bg-coral' },
    503: { judul: 'Sedang perawatan', pesan: 'Layanan sedang diperbarui. Coba lagi beberapa saat lagi.', status: 'Perawatan', bidang: 'bg-sun' },
};

export interface ErrorProps {
    status: number;
    path: string;
}

export default function Error({ status, path }: ErrorProps) {
    const { auth } = usePage().props;
    const e = isi[status] ?? isi[500];

    return (
        <>
            <Head title={`${status} ${e.judul}`} />
            <SkipLink />
            <main id="main" className="grid min-h-svh place-items-start p-3 pt-6 sm:place-items-center sm:p-6">
                <div className={`grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] place-items-center rounded-3xl px-4 py-16 sm:px-5 sm:py-24 ${e.bidang}`}>
                    <p className="display select-none text-[clamp(6rem,26vw,20rem)] leading-[0.8] text-ink/15" aria-hidden="true">{status}</p>
                    <div className="ticket relative -mt-[clamp(1rem,10vw,8rem)] w-full min-w-0 max-w-md rounded-3xl bg-white">
                        <div className="flex h-24 items-center justify-between gap-3 px-6 sm:px-7">
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-muted-foreground">Nomor tiket</p>
                                <p className="ticket-no truncate text-lg font-extrabold">{path}</p>
                            </div>
                            <span className="chip shrink-0 bg-ink text-white">{e.status}</span>
                        </div>
                        <div className="border-t border-line px-6 pb-8 pt-6 sm:px-7">
                            <h1 className="text-3xl font-extrabold tracking-tight">{e.judul}</h1>
                            <p className="mt-3 text-muted-foreground">{e.pesan}</p>
                            <Link href={auth.user ? '/tiket' : '/'} className="btn btn-dark mt-8">
                                {auth.user ? 'Kembali ke tiket' : 'Kembali ke beranda'} <span className="arrow" aria-hidden="true">→</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
