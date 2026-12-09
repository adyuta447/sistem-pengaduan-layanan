import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface CategoryRowProps {
    category: { id: number; nama: string; tickets_count: number };
}

/** Satu kategori: ubah nama di tempat; hapus hanya bila belum dipakai tiket mana pun. */
export default function CategoryRow({ category: c }: CategoryRowProps) {
    const form = useForm({ nama: c.nama });
    const simpan = (e: FormEvent) => {
        e.preventDefault();
        form.put(`/admin/kategori/${c.id}`, { preserveScroll: true });
    };
    return (
        <div className="flex flex-wrap items-center gap-3 p-4">
            <form onSubmit={simpan} className="flex min-w-60 flex-1 gap-2">
                <label htmlFor={`kategori-${c.id}`} className="sr-only">
                    Nama kategori
                </label>
                <Input id={`kategori-${c.id}`} value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} required maxLength={100} className="h-10 px-4" />
                <Button type="submit" variant="outline" className="h-10" disabled={form.processing}>
                    Simpan
                </Button>
            </form>
            <Badge className="rounded-3xl border-0 bg-ink text-white">{c.tickets_count} tiket</Badge>
            {c.tickets_count === 0 && (
                <Button asChild className="h-10 bg-coral text-ink hover:bg-coral/85">
                    <Link href={`/admin/kategori/${c.id}`} method="delete" as="button" preserveScroll>
                        Hapus
                    </Link>
                </Button>
            )}
        </div>
    );
}
