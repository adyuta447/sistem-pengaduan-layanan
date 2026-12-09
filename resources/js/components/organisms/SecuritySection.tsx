import Photo from '@/components/atoms/Photo';
import TightText from '@/components/atoms/TightText';

export interface SecuritySectionProps {
    points: [judul: string, keterangan: string][];
}

export default function SecuritySection({ points }: SecuritySectionProps) {
    return (
        <section id="keamanan" className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-24 lg:grid-cols-12" aria-labelledby="keamanan-judul">
            <div className="lg:col-span-7" data-reveal="clip">
                <Photo id="1558494949-ef010cbdcc31" alt="Rak server dengan kabel jaringan berwarna" w={1100} h={900} className="aspect-[11/9] w-full rounded-3xl" />
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
                <h2 id="keamanan-judul" className="text-l-fluid font-extrabold tracking-tight" data-split>
                    <TightText>Keamanan yang bisa dibuktikan.</TightText>
                </h2>
                <ul className="mt-8 border-t border-line">
                    {points.map(([a, b]) => (
                        <li key={a} className="border-b border-line py-5">
                            <strong className="block text-lg">{a}</strong>
                            <span className="text-muted-foreground">{b}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
