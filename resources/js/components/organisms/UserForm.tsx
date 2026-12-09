import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import FormField from '@/components/molecules/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Role } from '@/types';

export interface UserFormData {
    id: number;
    nama: string;
    nim_nip: string;
    email: string;
    role: Role;
    is_active: boolean;
    mfa_enabled?: boolean;
}

export interface UserFormProps {
    /** null untuk tambah pengguna baru. */
    user: UserFormData | null;
    roles: Role[];
}

export default function UserForm({ user, roles }: UserFormProps) {
    const ubah = user !== null;
    const form = useForm({ nama: user?.nama ?? '', nim_nip: user?.nim_nip ?? '', email: user?.email ?? '', role: user?.role ?? 'pemohon', is_active: user?.is_active ?? true, password: '' });

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        if (ubah) form.put(`/admin/pengguna/${user.id}`);
        else form.post('/admin/pengguna');
    };

    const teks = (id: 'nama' | 'nim_nip' | 'email', label: string, type = 'text', max = 100) => (
        <FormField id={id} label={label} error={form.errors[id]}>
            <Input id={id} type={type} value={form.data[id]} onChange={(e) => form.setData(id, e.target.value)} required maxLength={max} className="h-11 px-5" />
        </FormField>
    );

    return (
        <form onSubmit={simpan} className="grid gap-5">
            {teks('nama', 'Nama lengkap')}
            <div className="grid gap-5 sm:grid-cols-2">
                {teks('nim_nip', 'NIM/NIP', 'text', 30)}
                <FormField id="role" label="Peran" error={form.errors.role}>
                    <Select value={form.data.role} onValueChange={(v) => form.setData('role', v as Role)}>
                        <SelectTrigger id="role" className="h-11! w-full px-5 capitalize">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-3xl">
                            {roles.map((r) => (
                                <SelectItem key={r} value={r} className="capitalize">
                                    {r}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormField>
            </div>
            {teks('email', 'Email', 'email', 255)}
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                <input
                    type="checkbox"
                    checked={form.data.is_active}
                    onChange={(e) => form.setData('is_active', e.target.checked)}
                    className="size-4 accent-brand"
                />
                Akun aktif (dapat masuk ke sistem)
            </label>
            {form.errors.is_active && <p className="text-sm font-semibold text-destructive">{form.errors.is_active}</p>}
            <FormField id="password" label={ubah ? 'Password (kosongkan jika tidak diubah)' : 'Password'} hint="Minimal 8 karakter, berisi huruf dan angka." error={form.errors.password}>
                <Input id="password" type="password" autoComplete="new-password" required={!ubah} value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} className="h-11 px-5" />
            </FormField>
            <div className="flex gap-3">
                <Button type="submit" size="lg" disabled={form.processing}>
                    Simpan
                </Button>
                <Button asChild variant="outline" size="lg">
                    <Link href="/admin/pengguna">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
