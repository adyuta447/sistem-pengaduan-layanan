import { Link, router } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import PaginationNav from '@/components/molecules/PaginationNav';
import SearchForm from '@/components/molecules/SearchForm';
import UserTable, { type UserRowData } from '@/components/organisms/UserTable';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Paginated } from '@/types';

export interface UsersIndexProps {
    users: Paginated<UserRowData>;
    q: string;
}

export default function Index({ users, q }: UsersIndexProps) {
    return (
        <DashboardTemplate
            title="Pengguna"
            actions={
                <Button asChild size="sm">
                    <Link href="/admin/pengguna/create">
                        <UserPlus aria-hidden="true" />
                        <span className="hidden sm:inline">Tambah pengguna</span>
                        <span className="sm:hidden">Tambah</span>
                    </Link>
                </Button>
            }
        >
            <Card className="gap-0 overflow-hidden py-0">
                <SearchForm
                    id="q"
                    label="Cari pengguna"
                    placeholder="Cari nama, email, atau NIM/NIP"
                    defaultValue={q}
                    onSearch={(v) => router.get('/admin/pengguna', v ? { q: v } : {}, { preserveState: true })}
                    className="border-b p-4"
                />
                <UserTable users={users.data} />
            </Card>
            <PaginationNav page={users} />
        </DashboardTemplate>
    );
}
