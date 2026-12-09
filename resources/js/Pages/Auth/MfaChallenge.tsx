import { Link, useForm } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import Arrow from '@/components/atoms/Arrow';
import Logo from '@/components/atoms/Logo';
import FormField from '@/components/molecules/FormField';
import AuthTemplate from '@/components/templates/AuthTemplate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface MfaChallengeProps {
    email: string;
    sisaDetik: number;
}

export default function MfaChallenge({ email, sisaDetik }: MfaChallengeProps) {
    const form = useForm({ code: '' });

    const verifikasi = (e: FormEvent) => {
        e.preventDefault();
        form.post('/login/mfa', { onFinish: () => form.reset('code') });
    };

    return (
        <AuthTemplate
            title="Verifikasi MFA"
            aside={
                <div className="sticky top-3 flex h-[calc(100svh-1.5rem)] flex-col justify-between overflow-hidden rounded-3xl bg-brand p-8 text-white">
                    <ShieldCheck className="size-12" aria-hidden="true" />
                    <div className="rounded-3xl bg-white p-7 text-ink">
                        <p className="text-2xl font-extrabold leading-tight tracking-tight">Autentikasi dua faktor melindungi akun dari penyalahgunaan password.</p>
                        <p className="mt-3 text-sm text-muted-foreground">Masukkan kode 6 digit dari aplikasi autentikator atau salah satu kode pemulihan satu kali pakai.</p>
                    </div>
                </div>
            }
        >
            <Logo />
            <h1 className="display mt-10 text-4xl sm:text-5xl">Verifikasi MFA</h1>
            <p className="mt-3 text-pretty text-muted-foreground">
                Akun <span className="font-semibold text-ink">{email}</span> memerlukan verifikasi langkah kedua. Sesi tantangan berlaku sekitar {Math.max(1, Math.ceil(sisaDetik / 60))} menit.
            </p>

            <form onSubmit={verifikasi} className="mt-8 grid gap-5" noValidate>
                <FormField id="code" label="Kode autentikator atau kode pemulihan" hint="Contoh TOTP: 123456, atau kode pemulihan: ABCD-EFGH" error={form.errors.code}>
                    <Input
                        id="code"
                        type="text"
                        inputMode="text"
                        autoComplete="one-time-code"
                        autoFocus
                        required
                        maxLength={32}
                        value={form.data.code}
                        onChange={(e) => form.setData('code', e.target.value)}
                        placeholder="123456"
                        className="h-12 bg-card px-5 font-mono text-lg tracking-widest"
                        aria-invalid={!!form.errors.code}
                    />
                </FormField>

                <Button type="submit" className="btn h-12 text-base font-bold" disabled={form.processing}>
                    {form.processing ? 'Memverifikasi' : 'Verifikasi dan masuk'} <Arrow />
                </Button>
            </form>

            <div className="mt-6">
                <Button asChild variant="outline" className="w-full">
                    <Link href="/login/mfa/batal" method="post" as="button">
                        Batal dan kembali ke halaman masuk
                    </Link>
                </Button>
            </div>
        </AuthTemplate>
    );
}
