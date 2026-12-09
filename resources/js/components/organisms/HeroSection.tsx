import { Link } from '@inertiajs/react';
import Arrow from '@/components/atoms/Arrow';
import Photo from '@/components/atoms/Photo';
import WordReveal from '@/components/atoms/WordReveal';

export interface HeroSectionProps {
    /** Contoh nomor tiket hari ini, misalnya TI261209K7Q2A. */
    contohNomor: string;
}

export default function HeroSection({ contohNomor }: HeroSectionProps) {
    return (
        <section className="mx-auto grid max-w-7xl items-end gap-10 px-6 pb-16 pt-6 lg:grid-cols-12 lg:pb-24 lg:pt-12">
            <div className="lg:col-span-7">
                {/* Intro hero murni CSS (kata demi kata naik dari masker), jadi tidak menunggu JavaScript. */}
                <h1 className="display text-xl-fluid -ml-[0.04em]">
                    <WordReveal text="Lapor masalah TI kampus, pantau sampai selesai." />
                </h1>
                <p className="intro mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground [--d:420ms]">
                    Akun terkunci, Wi-Fi putus, e-learning error, atau proyektor mati. Kirim satu laporan, dapat nomor tiket, lalu lihat siapa yang
                    menangani dan kapan selesai.
                </p>
                <div className="intro mt-10 flex flex-wrap gap-3 [--d:560ms]">
                    <Link href="/tiket/baru" className="btn btn-primary px-7 py-4 text-base">
                        Buat pengaduan <Arrow />
                    </Link>
                    <a href="#alur" className="btn btn-ghost px-7 py-4 text-base">Lihat alurnya</a>
                </div>
            </div>
            <div className="intro intro--clip relative lg:col-span-5 [--d:120ms]">
                <Photo id="1522202176988-66273c2fd55f" alt="Mahasiswa bekerja bersama dengan laptop di meja kampus" w={1000} h={1150} priority className="aspect-[20/23] w-full rounded-3xl" />
                {/* Yang kamu dapat setelah melapor: nomor tiket berstatus Baru. */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-3xl bg-white px-5 py-4 sm:inset-x-6 sm:bottom-6 sm:px-6">
                    <div className="min-w-0">
                        <p className="text-xs font-bold text-muted-foreground">Nomor tiket kamu</p>
                        <p className="ticket-no truncate text-xl font-extrabold sm:text-2xl">{contohNomor}</p>
                    </div>
                    <span className="chip shrink-0 bg-sun text-ink">Baru</span>
                </div>
            </div>
        </section>
    );
}
