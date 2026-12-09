import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import FormField from '@/components/molecules/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export interface TicketFormProps {
    categories: { id: number; nama: string }[];
    /** Kuota harian habis: tombol kirim dimatikan (server tetap menolak). */
    disabled?: boolean;
}

export default function TicketForm({ categories, disabled = false }: TicketFormProps) {
    const form = useForm({ category_id: '', judul: '', deskripsi: '' });
    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post('/tiket');
    };

    return (
        <form onSubmit={kirim} className="grid gap-6">
            <fieldset className="grid gap-2">
                <legend className="mb-2 text-sm font-semibold">Kategori</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                    {categories.map((c) => (
                        <label
                            key={c.id}
                            className="cursor-pointer rounded-3xl border p-4 font-semibold transition-colors hover:border-ink has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
                        >
                            <input
                                type="radio"
                                name="category_id"
                                value={c.id}
                                checked={form.data.category_id === String(c.id)}
                                onChange={(e) => form.setData('category_id', e.target.value)}
                                className="sr-only"
                                required
                            />
                            {c.nama}
                        </label>
                    ))}
                </div>
                {form.errors.category_id && <p className="text-sm font-semibold text-destructive">{form.errors.category_id}</p>}
            </fieldset>

            <FormField id="judul" label="Judul" error={form.errors.judul}>
                <Input id="judul" value={form.data.judul} onChange={(e) => form.setData('judul', e.target.value)} maxLength={150} required className="h-11 px-5" placeholder="Contoh: Wi-Fi gedung AA lantai 3 putus" />
            </FormField>

            <FormField id="deskripsi" label="Deskripsi" error={form.errors.deskripsi}>
                <Textarea id="deskripsi" rows={7} value={form.data.deskripsi} onChange={(e) => form.setData('deskripsi', e.target.value)} maxLength={5000} required className="rounded-3xl px-5 py-3" placeholder="Apa yang terjadi, sejak kapan, dan di mana lokasinya?" />
            </FormField>

            <div className="flex flex-wrap gap-3">
                <Button type="submit" size="lg" disabled={disabled || form.processing}>
                    {form.processing ? 'Mengirim' : 'Kirim pengaduan'}
                </Button>
                <Button asChild variant="outline" size="lg">
                    <Link href="/tiket">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
