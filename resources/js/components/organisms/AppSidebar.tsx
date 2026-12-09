import { usePage } from '@inertiajs/react';
import { ScrollText, ShieldAlert, ShieldCheck, SquarePen, Tags, Ticket, Users } from 'lucide-react';
import type { ComponentProps } from 'react';
import Logo from '@/components/atoms/Logo';
import NavMain, { type NavItem } from '@/components/molecules/NavMain';
import NavUser from '@/components/molecules/NavUser';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/components/ui/sidebar';
import type { AuthUser } from '@/types';

export interface AppSidebarProps extends ComponentProps<typeof Sidebar> {
    user: AuthUser;
    /** URL halaman saat ini, untuk menandai menu aktif. */
    url: string;
}

export default function AppSidebar({ user, url, ...props }: AppSidebarProps) {
    const { securityAlerts } = usePage().props;
    const di = (prefix: string) => url === prefix || url.startsWith(`${prefix}/`) || url.startsWith(`${prefix}?`);

    // Menu mengikuti matriks akses: hanya yang boleh dibuka peran ini yang tampil (server tetap memeriksa ulang).
    const layanan: NavItem[] = [{ title: 'Tiket', href: '/tiket', icon: Ticket, active: di('/tiket') && !di('/tiket/baru') }];
    if (user.role === 'pemohon') layanan.push({ title: 'Buat pengaduan', href: '/tiket/baru', icon: SquarePen, active: di('/tiket/baru') });
    layanan.push({ title: 'Keamanan akun', href: '/keamanan-akun', icon: ShieldCheck, active: di('/keamanan-akun') });

    const admin: NavItem[] = [
        { title: 'Monitoring keamanan', href: '/admin/keamanan', icon: ShieldAlert, active: di('/admin/keamanan'), badge: securityAlerts?.unreadCount ?? 0 },
        { title: 'Pengguna', href: '/admin/pengguna', icon: Users, active: di('/admin/pengguna') },
        { title: 'Kategori', href: '/admin/kategori', icon: Tags, active: di('/admin/kategori') },
        { title: 'Log aktivitas', href: '/admin/log', icon: ScrollText, active: di('/admin/log') },
    ];

    return (
        <Sidebar collapsible="offcanvas" {...props}>
            <SidebarHeader className="px-3 pt-4">
                <Logo href="/tiket" inverted />
            </SidebarHeader>
            <SidebarContent>
                <NavMain label="Layanan" items={layanan} />
                {user.role === 'admin' && <NavMain label="Administrasi" items={admin} />}
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={user} />
            </SidebarFooter>
        </Sidebar>
    );
}
