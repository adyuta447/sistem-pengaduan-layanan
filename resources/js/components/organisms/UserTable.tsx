import { Link } from '@inertiajs/react';
import RoleBadge from '@/components/atoms/RoleBadge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Role } from '@/types';

export interface UserRowData {
    id: number;
    nama: string;
    nim_nip: string;
    email: string;
    role: Role;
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
                    <TableHead className="hidden sm:table-cell">Peran</TableHead>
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
                            <RoleBadge role={u.role} className="mt-1 flex w-fit sm:hidden" />
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{u.nim_nip}</TableCell>
                        <TableCell className="hidden lg:table-cell">{u.email}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                            <RoleBadge role={u.role} />
                        </TableCell>
                        <TableCell className="pr-5">
                            <div className="flex justify-end gap-2">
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
