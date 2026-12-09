import { Link } from '@inertiajs/react';
import RoleBadge from '@/components/atoms/RoleBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Role } from '@/types';

export interface UserRowData {
    id: number;
    nama: string;
    nim_nip: string;
    email: string;
    role: Role;
    is_active: boolean;
    mfa_enabled: boolean;
    /** Akun yang sedang login; tidak boleh menghapus diri sendiri. */
    self: boolean;
}

export interface UserTableProps {
    users: UserRowData[];
}

export default function UserTable({ users }: UserTableProps) {
    return (
        <Table>
            <TableHeader className="bg-muted">
                <TableRow>
                    <TableHead className="pl-5">Nama</TableHead>
                    <TableHead className="hidden md:table-cell">NIM/NIP</TableHead>
                    <TableHead className="hidden lg:table-cell">Email</TableHead>
                    <TableHead className="hidden sm:table-cell">Peran & Keamanan</TableHead>
                    <TableHead className="pr-5">
                        <span className="sr-only">Aksi</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users.map((u) => (
                    <TableRow key={u.id}>
                        <TableCell className="py-4 pl-5 whitespace-normal">
                            <span className="font-bold">{u.nama}</span>
                            {/* Ponsel: peran pindah ke bawah nama agar tombol aksi tetap muat. */}
                            <div className="mt-1 flex flex-wrap gap-1 sm:hidden">
                                <RoleBadge role={u.role} />
                                <Badge className={`rounded-3xl border-0 font-bold ${u.is_active ? 'bg-mint text-ink' : 'bg-coral text-ink'}`}>
                                    {u.is_active ? 'Aktif' : 'Nonaktif'}
                                </Badge>
                                {u.mfa_enabled && <Badge className="rounded-3xl border-0 bg-brand font-bold text-white">MFA</Badge>}
                            </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{u.nim_nip}</TableCell>
                        <TableCell className="hidden lg:table-cell">{u.email}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                            <div className="flex flex-wrap gap-1.5">
                                <RoleBadge role={u.role} />
                                <Badge className={`rounded-3xl border-0 font-bold ${u.is_active ? 'bg-mint text-ink' : 'bg-coral text-ink'}`}>
                                    {u.is_active ? 'Aktif' : 'Nonaktif'}
                                </Badge>
                                {u.mfa_enabled && <Badge className="rounded-3xl border-0 bg-brand font-bold text-white">MFA</Badge>}
                            </div>
                        </TableCell>
                        <TableCell className="pr-5">
                            <div className="flex justify-end gap-2">
                                {u.mfa_enabled && (
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={`/admin/pengguna/${u.id}/reset-mfa`} method="post" as="button" preserveScroll>
                                            Reset MFA
                                        </Link>
                                    </Button>
                                )}
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/admin/pengguna/${u.id}/edit`}>Ubah</Link>
                                </Button>
                                {!u.self && (
                                    <Button asChild size="sm" className="bg-coral text-ink hover:bg-coral/85">
                                        <Link href={`/admin/pengguna/${u.id}`} method="delete" as="button" preserveScroll>
                                            Hapus
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
