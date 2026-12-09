import { Link } from '@inertiajs/react';
import Arrow from '@/components/atoms/Arrow';
import Photo from '@/components/atoms/Photo';
import TightText from '@/components/atoms/TightText';
import { unsplash } from '@/lib/unsplash';

export interface ServiceIndexProps {
    categories: { id: number; nama: string }[];
    /** Foto dan keterangan per kategori, urut sesuai id kategori. */
    services: [foto: string, keterangan: string][];
}

export default function ServiceIndex({ categories, services }: ServiceIndexProps) {
    return (
        <section id="layanan" className="mx-auto max-w-7xl px-6 py-20 lg:py-28" aria-labelledby="layanan-judul">
            <div className="grid gap-4 lg:grid-cols-12">
                <h2 id="layanan-judul" className="text-l-fluid font-extrabold tracking-tight lg:col-span-6" data-split>
                    <TightText>Yang bisa kamu laporkan.</TightText>
                </h2>
                <p className="max-w-md text-muted-foreground lg:col-span-4 lg:col-start-9 lg:self-end">Pilih salah satu kategori saat mengisi formulir. Admin bisa menambah kategori baru.</p>
            </div>
            <ul className="mt-12 border-t border-line" data-index>
                {categories.map((c, i) => {
                    const [foto, desc] = services[i] ?? services[0];
                    return (
                        <li key={c.id} className="border-b border-line py-2">
                            <Link href="/tiket/baru" data-preview={i % services.length} className="index-row grid items-center gap-x-6 gap-y-3 px-5 py-6 sm:grid-cols-12">
                                <Photo id={foto} alt="" w={480} h={300} className="index-thumb aspect-[8/5] w-full rounded-3xl sm:col-span-12" />
                                <span className="text-[clamp(1.5rem,1.1rem+1.8vw,2.75rem)] font-extrabold leading-tight tracking-tight sm:col-span-5">{c.nama}</span>
                                <span data-desc className="muted-text text-muted-foreground sm:col-span-3 sm:col-start-8">{desc}</span>
                                <span className="text-sm font-bold sm:col-span-2 sm:justify-self-end">
                                    Laporkan <Arrow />
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
            {/* Satu gambar per kategori, ditumpuk; berganti gambar tidak membatalkan unduhan yang sedang jalan. */}
            <div className="preview" aria-hidden="true">
                {services.map(([foto], i) => (
                    <img key={foto} src={unsplash(foto, 640, 800)} alt="" loading="lazy" data-i={i} className="absolute inset-0 h-full w-full rounded-3xl object-cover opacity-0" width={640} height={800} />
                ))}
            </div>
        </section>
    );
}
