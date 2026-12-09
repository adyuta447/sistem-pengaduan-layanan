import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';

export interface NavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    active: boolean;
    badge?: number;
}

export interface NavMainProps {
    label: string;
    items: NavItem[];
}

export default function NavMain({ label, items }: NavMainProps) {
    return (
        <SidebarGroup>
            <SidebarGroupLabel className="text-white/60">{label}</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton asChild isActive={item.active} tooltip={item.title} className="data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground">
                                <Link href={item.href} aria-current={item.active ? 'page' : undefined}>
                                    <item.icon aria-hidden="true" />
                                    <span className="flex-1 truncate">{item.title}</span>
                                    {item.badge !== undefined && item.badge > 0 && (
                                        <span className="rounded-3xl bg-coral px-2 py-0.5 text-xs font-extrabold text-ink tabular-nums">{item.badge}</span>
                                    )}
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
