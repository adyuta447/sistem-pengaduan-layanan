import { Head, usePage } from '@inertiajs/react';
import type { ReactNode, Ref } from 'react';
import SkipLink from '@/components/atoms/SkipLink';
import type { SectionLink } from '@/components/molecules/SectionLinks';
import LandingFooter from '@/components/organisms/LandingFooter';
import LandingHeader from '@/components/organisms/LandingHeader';

export interface LandingTemplateProps {
    title: string;
    links: SectionLink[];
    children: ReactNode;
    /** Elemen akar, dipakai hook gerak halaman sebagai scope GSAP. */
    rootRef?: Ref<HTMLDivElement>;
}

export default function LandingTemplate({ title, links, children, rootRef }: LandingTemplateProps) {
    const { auth } = usePage().props;
    return (
        <div ref={rootRef}>
            <Head title={title} />
            <SkipLink />
            <LandingHeader user={auth.user} links={links} />
            <main id="main" tabIndex={-1} className="outline-none">
                {children}
            </main>
            <LandingFooter />
        </div>
    );
}
