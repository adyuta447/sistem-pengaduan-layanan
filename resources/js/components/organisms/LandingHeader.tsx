import { Link } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import Logo from '@/components/atoms/Logo';
import SectionLinks, { type SectionLink } from '@/components/molecules/SectionLinks';
import type { AuthUser } from '@/types';

export interface LandingHeaderProps {
    user: AuthUser | null;
    links: SectionLink[];
}

export default function LandingHeader({ user, links }: LandingHeaderProps) {
    return (
        <>
            <header className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-6">
                <Logo />
                <nav aria-label="Navigasi utama" className="flex items-center gap-7">
                    <SectionLinks links={links} className="hidden md:flex" />
                    {user ? (
                        <Link href="/tiket" aria-label={`Buka dasbor, masuk sebagai ${user.nama}`} title="Buka dasbor" className="btn btn-dark size-11 p-0">
                            <UserRound aria-hidden="true" className="size-5" />
                        </Link>
                    ) : (
                        <Link href="/login" className="btn btn-dark">
                            Masuk
                        </Link>
                    )}
                </nav>
            </header>
            {/* Ponsel: tautan bagian tetap tersedia sebagai baris di bawah header. */}
            <nav aria-label="Bagian halaman" className="px-6 md:hidden">
                <SectionLinks links={links} className="gap-6 border-y border-line" />
            </nav>
        </>
    );
}
