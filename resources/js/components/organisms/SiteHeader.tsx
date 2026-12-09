import type { ReactNode } from 'react';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

export interface SiteHeaderProps {
    title: string;
    /** Tombol aksi di kanan header, misalnya "Buat pengaduan". */
    actions?: ReactNode;
}

export default function SiteHeader({ title, actions }: SiteHeaderProps) {
    return (
        <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b">
            <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
                <SidebarTrigger className="-ml-1" aria-label="Buka atau tutup sidebar" />
                <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                <h1 className="truncate text-base font-bold">{title}</h1>
                {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
            </div>
        </header>
    );
}
