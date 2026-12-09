import { Link } from '@inertiajs/react';
import { EllipsisVertical, House, LogOut, ShieldCheck } from 'lucide-react';
import RoleBadge from '@/components/atoms/RoleBadge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import type { AuthUser } from '@/types';

export interface NavUserProps {
    user: AuthUser;
}

const inisial = (nama: string) =>
    nama
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((k) => k[0]!.toUpperCase())
        .join('');

export default function NavUser({ user }: NavUserProps) {
    const { isMobile } = useSidebar();
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                            <Avatar className="size-8 rounded-3xl">
                                <AvatarFallback className="rounded-3xl bg-sun font-bold text-ink">{inisial(user.nama)}</AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-semibold">{user.nama}</span>
                                <span className="truncate text-xs capitalize text-white/70">{user.role}</span>
                            </div>
                            <EllipsisVertical className="ml-auto size-4" aria-hidden="true" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="min-w-56 rounded-3xl" side={isMobile ? 'bottom' : 'right'} align="end" sideOffset={4}>
                        <DropdownMenuLabel className="flex items-center justify-between gap-3 font-normal">
                            <span className="truncate font-semibold">{user.nama}</span>
                            <RoleBadge role={user.role} />
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem asChild>
                                <Link href="/keamanan-akun">
                                    <ShieldCheck aria-hidden="true" />
                                    Keamanan akun
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/">
                                    <House aria-hidden="true" />
                                    Beranda
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href="/logout" method="post" as="button" className="w-full">
                                <LogOut aria-hidden="true" />
                                Keluar
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
