import { Head, Link, usePage } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import SkipLink from '@/components/atoms/SkipLink';
import FlashMessages from '@/components/molecules/FlashMessages';
import AppSidebar from '@/components/organisms/AppSidebar';
import SiteHeader from '@/components/organisms/SiteHeader';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export interface DashboardTemplateProps {
    title: string;
    actions?: ReactNode;
    children: ReactNode;
}

/** Kerangka dashboard ala shadcn "dashboard-01": sidebar inset, header berjudul, lalu konten. */
export default function DashboardTemplate({ title, actions, children }: DashboardTemplateProps) {
    const { auth, securityAlerts } = usePage().props;
    const url = usePage().url;
    const showSecurityBanner = auth.user?.role === 'admin' && (securityAlerts?.unreadCount ?? 0) > 0 && !url.startsWith('/admin/keamanan');

    return (
        <SidebarProvider>
            <Head title={title} />
            <SkipLink />
            <AppSidebar variant="inset" user={auth.user!} url={url} />
            <SidebarInset>
                <SiteHeader title={title} actions={actions} />
                <main id="main" tabIndex={-1} className="@container/main flex flex-1 flex-col gap-4 p-4 outline-none md:gap-6 md:p-6">
                    {showSecurityBanner && (
                        <Alert className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-0 bg-coral text-ink" role="alert">
                            <div className="flex items-start gap-3">
                                <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                                <AlertDescription className="font-semibold text-ink">
                                    Terdeteksi {securityAlerts?.unreadCount} peringatan aktivitas mencurigakan
                                    {securityAlerts?.latest ? `: ${securityAlerts.latest.judul}` : '.'}
                                </AlertDescription>
                            </div>
                            <Button asChild size="sm" variant="secondary">
                                <Link href="/admin/keamanan">Tinjau di monitoring keamanan</Link>
                            </Button>
                        </Alert>
                    )}
                    <FlashMessages />
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
