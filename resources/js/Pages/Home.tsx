import { useRef } from 'react';
import ClosingCta from '@/components/organisms/ClosingCta';
import HeroSection from '@/components/organisms/HeroSection';
import SecuritySection from '@/components/organisms/SecuritySection';
import ServiceIndex from '@/components/organisms/ServiceIndex';
import StatusFlow from '@/components/organisms/StatusFlow';
import TicketNumberPoster from '@/components/organisms/TicketNumberPoster';
import LandingTemplate from '@/components/templates/LandingTemplate';
import { babak, keamanan, layanan } from '@/data/home';
import { useHomeMotion, useLenis } from '@/lib/motion';

export interface HomeProps {
    categories: { id: number; nama: string }[];
    contohNomor: string;
}

const tautanBagian = [
    { href: '#alur', label: 'Alur' },
    { href: '#layanan', label: 'Layanan' },
    { href: '#keamanan', label: 'Keamanan' },
];

export default function Home({ categories, contohNomor }: HomeProps) {
    const scope = useRef<HTMLDivElement>(null);
    useLenis();
    useHomeMotion(scope);

    return (
        <LandingTemplate title="Lapor dan pantau tiket masalah TI" links={tautanBagian} rootRef={scope}>
            <HeroSection contohNomor={contohNomor} />
            <TicketNumberPoster contohNomor={contohNomor} />
            <StatusFlow contohNomor={contohNomor} chapters={babak} />
            <ServiceIndex categories={categories} services={layanan} />
            <SecuritySection points={keamanan} />
            <ClosingCta />
        </LandingTemplate>
    );
}
