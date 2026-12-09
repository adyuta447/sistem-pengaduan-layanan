import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import SkipLink from '@/components/atoms/SkipLink';

export interface AuthTemplateProps {
    title: string;
    /** Panel visual di kiri (layar lebar saja). */
    aside: ReactNode;
    children: ReactNode;
}

/** Halaman autentikasi layar terbagi: visual di kiri, form di kanan tanpa kartu (pola blok login-02 shadcn). */
export default function AuthTemplate({ title, aside, children }: AuthTemplateProps) {
    return (
        <>
            <Head title={title} />
            <SkipLink />
            <div className="grid min-h-svh lg:grid-cols-2">
                <div className="relative hidden p-3 lg:block">{aside}</div>
                <main id="main" tabIndex={-1} className="flex flex-col justify-center gap-10 p-6 outline-none sm:p-10">
                    <div className="mx-auto w-full max-w-sm">{children}</div>
                    <Link href="/" className="draw mx-auto py-1 text-sm font-semibold text-muted-foreground hover:text-ink">
                        Kembali ke beranda
                    </Link>
                </main>
            </div>
        </>
    );
}
