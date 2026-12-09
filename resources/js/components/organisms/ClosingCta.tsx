import { Link } from '@inertiajs/react';
import Arrow from '@/components/atoms/Arrow';
import TightText from '@/components/atoms/TightText';

export interface ClosingCtaProps {
    /** Tujuan tombol aksi. */
    href?: string;
}

export default function ClosingCta({ href = '/tiket/baru' }: ClosingCtaProps) {
    return (
        <section className="px-3 pb-3 sm:px-6 sm:pb-6" aria-labelledby="penutup-judul">
            <div className="rounded-3xl bg-brand px-6 py-16 text-white sm:px-12 lg:py-24">
                <h2 id="penutup-judul" className="display text-xl-fluid max-w-5xl" data-split>
                    <TightText>Ada yang tidak jalan? Laporkan sekarang.</TightText>
                </h2>
                <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
                    <p className="max-w-md text-lg text-white/85">Masuk dengan akun yang diberikan admin layanan TI, lalu isi formulir singkat.</p>
                    <Link href={href} className="btn btn-sun px-7 py-4 text-base">
                        Buat pengaduan <Arrow />
                    </Link>
                </div>
            </div>
        </section>
    );
}
