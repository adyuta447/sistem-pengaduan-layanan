import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import FormField from '@/components/molecules/FormField';
import CategoryRow from '@/components/organisms/CategoryRow';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export interface CategoriesIndexProps {
    categories: { id: number; nama: string; tickets_count: number }[];
}

export default function Index({ categories }: CategoriesIndexProps) {
    const baru = useForm({ nama: '' });
    const tambah = (e: FormEvent) => {
        e.preventDefault();
        baru.post('/admin/kategori', { preserveScroll: true, onSuccess: () => baru.reset() });
    };

    return (
        <DashboardTemplate title="Kategori">
            <div className="grid gap-6 @4xl/main:grid-cols-[1fr_320px]">
                <Card className="gap-0 divide-y py-0">
                    {categories.map((c) => (
                        // Key ikut nama agar form baris direset setelah nama tersimpan.
                        <CategoryRow key={`${c.id}-${c.nama}`} category={c} />
                    ))}
                </Card>
                <Card className="h-fit border-0 bg-ink text-white">
                    <CardContent>
                        <form onSubmit={tambah} className="grid gap-4">
                            <FormField id="nama" label="Kategori baru">
                                <Input id="nama" value={baru.data.nama} onChange={(e) => baru.setData('nama', e.target.value)} required maxLength={100} className="h-11 bg-white px-5 text-ink" placeholder="Contoh: Email kampus" />
                            </FormField>
                            {baru.errors.nama && <p className="text-sm font-semibold text-sun">{baru.errors.nama}</p>}
                            <Button type="submit" className="w-full bg-sun text-ink hover:bg-sun-deep" disabled={baru.processing}>
                                Tambah kategori
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </DashboardTemplate>
    );
}
