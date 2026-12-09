import TightText from '@/components/atoms/TightText';
import type { Babak } from '@/data/home';

export interface StatusFlowProps {
    contohNomor: string;
    chapters: Babak[];
}

export default function StatusFlow({ contohNomor, chapters }: StatusFlowProps) {
    return (
        <section id="alur" className="mx-auto max-w-7xl px-6 pb-16" aria-labelledby="alur-judul">
            <div className="grid gap-4 py-10 lg:grid-cols-12">
                <h2 id="alur-judul" className="text-l-fluid font-extrabold tracking-tight lg:col-span-6" data-split>
                    <TightText>Satu tiket, tiga status.</TightText>
                </h2>
                <p className="max-w-md text-muted-foreground lg:col-span-4 lg:col-start-9 lg:self-end">
                    Gulir pelan dan ikuti satu laporan dari masuk sampai beres. Warna panggung adalah statusnya.
                </p>
            </div>

            <div className="flow lg:grid lg:grid-cols-12 lg:gap-10" data-flow data-state="0">
                <div className="flow__stage z-10 overflow-hidden rounded-3xl lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:self-start" aria-hidden="true">
                    <div className="flow__layer bg-sun" />
                    <div className="flow__layer bg-brand" data-flood="0.3333" />
                    <div className="flow__layer bg-mint" data-flood="0.6667" />

                    <div className="absolute inset-x-6 top-5 overflow-hidden text-[clamp(3rem,11vw,9.5rem)] font-extrabold uppercase tracking-[-0.05em] lg:text-[clamp(4rem,8.4vw,9.5rem)]">
                        <div className="flow__word overflow-hidden">
                            <div className="flow__track" data-track>
                                <span className="flow__word text-sun-deep">Baru</span>
                                <span className="flow__word text-brand-deep">Diproses</span>
                                <span className="flow__word text-mint-deep">Selesai</span>
                            </div>
                        </div>
                    </div>

                    <div className="absolute inset-0 grid place-items-center px-5 pt-16 max-lg:place-items-start max-lg:justify-items-center max-lg:pt-[var(--pad)]">
                        <div data-tilt className="w-full max-w-[25rem]">
                            <div className="ticket relative rounded-3xl bg-white pb-12 text-ink">
                                <div className="flex h-24 items-center justify-between gap-4 px-6 sm:px-7">
                                    <div>
                                        <p className="text-xs font-bold text-muted-foreground">Nomor tiket</p>
                                        <p className="ticket-no text-xl font-extrabold">{contohNomor}</p>
                                    </div>
                                    <div className="h-7 w-24 overflow-hidden rounded-3xl text-xs font-bold">
                                        <div className="pill__track" data-track>
                                            <span className="justify-center bg-sun">Baru</span>
                                            <span className="justify-center bg-brand text-white">Diproses</span>
                                            <span className="justify-center bg-mint">Selesai</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="border-t border-line px-6 pb-7 pt-5 sm:px-7">
                                    <p className="text-lg font-extrabold leading-snug">Wi-Fi gedung AA lantai 3 putus terus</p>
                                    <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <dt className="font-semibold text-muted-foreground">Kategori</dt>
                                            <dd className="font-bold">Internet dan Wi-Fi</dd>
                                        </div>
                                        <div>
                                            <dt className="font-semibold text-muted-foreground">Petugas</dt>
                                            <dd className="font-bold">
                                                <span data-hide-from="1">Belum ada</span>
                                                <span data-show-from="1">Budi Santoso</span>
                                            </dd>
                                        </div>
                                    </dl>
                                    <div className="mt-5 grid text-sm">
                                        <p className="waiting col-start-1 row-start-1 grid place-items-center rounded-3xl border-2 border-dashed border-line p-4 font-semibold text-muted-foreground">
                                            Menunggu petugas mengambil tiket
                                        </p>
                                        <div className="col-start-1 row-start-1 rounded-3xl bg-paper p-4" data-show-from="1">
                                            <p className="font-bold">Budi Santoso</p>
                                            <p className="mt-1">Access point di AA 302 sedang kami ganti. Coba sambungkan lagi jam 14.00.</p>
                                        </div>
                                    </div>
                                    <span className="stamp absolute bottom-4 right-5 rotate-[-8deg] rounded-3xl border-4 border-mint-deep bg-white px-4 py-1 text-xl font-extrabold uppercase tracking-tight text-mint-deep transition-[opacity,scale] duration-500">
                                        Selesai
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Ponsel: teks bab tampil di dalam panggung, berganti mengikuti status, agar tidak tertutup panggung sticky. */}
                    <div className="flow__captions absolute inset-x-5 top-[calc(var(--pad)+22rem)] grid lg:hidden">
                        {chapters.map((b, n) => (
                            <div key={b.status} data-caption={n} className="col-start-1 row-start-1 self-end">
                                <p className="text-sm font-bold">{n + 1} dari 3, status {b.status}</p>
                                <p className="mt-1 text-2xl font-extrabold tracking-tight">{b.judul}</p>
                                <p className="mt-1 text-[0.95rem] leading-snug">{b.isi}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <ol className="relative max-lg:-mt-2 max-lg:opacity-0 lg:col-span-4 lg:col-start-1 lg:row-start-1">
                    {chapters.map((b, i) => (
                        <li key={b.status} className="flow__chapter flex flex-col justify-center py-10" data-chapter aria-current={i === 0 ? 'step' : undefined}>
                            <span className="flow__num grid size-11 place-items-center rounded-3xl border-2 border-ink text-lg font-extrabold">{i + 1}</span>
                            <h3 className="mt-6 text-3xl font-extrabold tracking-tight">{b.judul}</h3>
                            <p className="mt-3 max-w-sm text-lg leading-relaxed text-muted-foreground">{b.isi}</p>
                            <p className="mt-5 text-sm font-bold">Status: {b.status}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
