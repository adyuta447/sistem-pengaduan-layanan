import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import SkipLink from '@/components/atoms/SkipLink';
import FlashMessages from '@/components/molecules/FlashMessages';
import AppSidebar from '@/components/organisms/AppSidebar';
import SiteHeader from '@/components/organisms/SiteHeader';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export interface DashboardTemplateProps {
    title: string;
    actions?: ReactNode;
    children: ReactNode;
}

/** Kerangka dashboard ala shadcn "dashboard-01": sidebar inset, header berjudul, lalu konten. */
export default function DashboardTemplate({ title, actions, children }: DashboardTemplateProps) {
    const { auth } = usePage().props;
    const url = usePage().url;
    return (
        <SidebarProvider>
            <Head title={title} />
            <SkipLink />
            <AppSidebar variant="inset" user={auth.user!} url={url} />
            <SidebarInset>
                <SiteHeader title={title} actions={actions} />
                <main id="main" tabIndex={-1} className="@container/main flex flex-1 flex-col gap-4 p-4 outline-none md:gap-6 md:p-6">
                    <FlashMessages />
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
