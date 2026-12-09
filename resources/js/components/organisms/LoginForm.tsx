import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Arrow from '@/components/atoms/Arrow';
import FormField from '@/components/molecules/FormField';
import PasswordInput from '@/components/molecules/PasswordInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface LoginFormProps {
    /** Tampilkan pemberitahuan bahwa pengunjung dialihkan dari halaman yang butuh login. */
    redirected?: boolean;
}

export default function LoginForm({ redirected = false }: LoginFormProps) {
    const form = useForm({ email: '', password: '' });
    const masuk = (e: FormEvent) => {
        e.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <form onSubmit={masuk} className="grid gap-5" noValidate>
            {redirected && (
                <p className="rounded-3xl bg-sun p-5 text-sm font-bold leading-snug text-ink" role="status">
                    Masuk dulu untuk melanjutkan. Setelah itu kamu langsung dibawa ke halaman yang tadi dibuka.
                </p>
            )}
            <FormField id="email" label="Email" error={form.errors.email}>
                <Input id="email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} required autoComplete="username" className="h-12 bg-card px-5" placeholder="nama@kampus.test" aria-invalid={!!form.errors.email} />
            </FormField>
            <FormField id="password" label="Password" error={form.errors.password}>
                <PasswordInput id="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} required autoComplete="current-password" className="h-12 bg-card px-5" aria-invalid={!!form.errors.password} />
            </FormField>
            <Button type="submit" className="btn h-12 text-base font-bold" disabled={form.processing}>
                {form.processing ? 'Memeriksa' : 'Masuk'} <Arrow />
            </Button>
        </form>
    );
}
