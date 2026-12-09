import { Link, router, useForm } from '@inertiajs/react';
import { KeyRound, Laptop, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import FormField from '@/components/molecules/FormField';
import PasswordInput from '@/components/molecules/PasswordInput';
import QrCodeSvg from '@/components/molecules/QrCodeSvg';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export interface SessionRow {
    id: string;
    ip: string | null;
    perangkat: string;
    current: boolean;
    terakhir_aktif: string;
}

export interface AccountSecurityProps {
    mfa: {
        enabled: boolean;
        enabledAt: string | null;
        recoveryRemaining: number;
        setupSecret: string | null;
        setupUri: string | null;
        freshRecoveryCodes: string[] | null;
    };
    akun: {
        email: string;
        passwordChangedAt: string | null;
        lastLoginAt: string | null;
        lastLoginIp: string | null;
    };
    sessions: SessionRow[];
}

export default function Security({ mfa, akun, sessions }: AccountSecurityProps) {
    const [copied, setCopied] = useState(false);

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
        logout_others: true,
    });

    const confirmMfaForm = useForm({
        current_password: '',
        code: '',
    });

    const recoveryForm = useForm({
        current_password: '',
    });

    const disableMfaForm = useForm({
        current_password: '',
        code: '',
    });

    const otherSessionsForm = useForm({
        current_password: '',
    });

    const submitPassword = (e: FormEvent) => {
        e.preventDefault();
        passwordForm.patch('/keamanan-akun/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset('current_password', 'password', 'password_confirmation'),
        });
    };

    const submitConfirmMfa = (e: FormEvent) => {
        e.preventDefault();
        confirmMfaForm.post('/keamanan-akun/mfa/konfirmasi', {
            preserveScroll: true,
            onSuccess: () => confirmMfaForm.reset(),
        });
    };

    const submitRegenerateRecovery = (e: FormEvent) => {
        e.preventDefault();
        recoveryForm.post('/keamanan-akun/mfa/pemulihan', {
            preserveScroll: true,
            onSuccess: () => recoveryForm.reset(),
        });
    };

    const submitDisableMfa = (e: FormEvent) => {
        e.preventDefault();
        disableMfaForm.delete('/keamanan-akun/mfa', {
            preserveScroll: true,
            onSuccess: () => disableMfaForm.reset(),
        });
    };

    const submitLogoutOthers = (e: FormEvent) => {
        e.preventDefault();
        otherSessionsForm.post('/keamanan-akun/sesi-lain', {
            preserveScroll: true,
            onSuccess: () => otherSessionsForm.reset(),
        });
    };

    const salinSecret = async () => {
        if (!mfa.setupSecret || !navigator.clipboard) return;
        await navigator.clipboard.writeText(mfa.setupSecret);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <DashboardTemplate title="Keamanan akun">
            {mfa.freshRecoveryCodes && (
                <Alert className="rounded-3xl border-0 bg-sun text-ink">
                    <ShieldAlert aria-hidden="true" />
                    <AlertDescription className="grid gap-3 text-ink">
                        <p className="font-bold">Simpan kode pemulihan MFA berikut sekarang. Kode hanya ditampilkan satu kali dan dapat dipakai jika perangkat autentikator hilang.</p>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {mfa.freshRecoveryCodes.map((kode) => (
                                <code key={kode} className="rounded-3xl bg-white px-4 py-2 text-center font-mono text-sm font-bold text-ink">
                                    {kode}
                                </code>
                            ))}
                        </div>
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-6 @4xl/main:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                        <div className="grid gap-1">
                            <CardTitle className="flex items-center gap-2 text-xl font-extrabold">
                                <ShieldCheck className="size-5" aria-hidden="true" />
                                Autentikasi Dua Faktor (MFA)
                            </CardTitle>
                            <CardDescription>Lapisan verifikasi TOTP 6 digit selain password untuk akun {akun.email}.</CardDescription>
                        </div>
                        <Badge className={`rounded-3xl border-0 font-bold ${mfa.enabled ? 'bg-mint text-ink' : 'bg-sun text-ink'}`}>
                            {mfa.enabled ? 'Aktif' : 'Belum aktif'}
                        </Badge>
                    </CardHeader>
                    <CardContent className="grid gap-5">
                        {!mfa.enabled && !mfa.setupUri && (
                            <div className="grid gap-4">
                                <p className="text-sm text-muted-foreground">
                                    Gunakan aplikasi autentikator seperti Google Authenticator, Microsoft Authenticator, atau Aegis untuk membuat kode OTP berbasis waktu (RFC 6238).
                                </p>
                                <div>
                                    <Button type="button" onClick={() => router.post('/keamanan-akun/mfa/mulai', {}, { preserveScroll: true })}>
                                        Aktifkan MFA sekarang
                                    </Button>
                                </div>
                            </div>
                        )}

                        {!mfa.enabled && mfa.setupUri && mfa.setupSecret && (
                            <div className="grid gap-5">
                                <div className="flex flex-col items-start gap-5 rounded-3xl bg-muted p-5 sm:flex-row sm:items-center">
                                    <div className="shrink-0 overflow-hidden rounded-3xl bg-white p-3">
                                        <QrCodeSvg value={mfa.setupUri} className="size-36" />
                                    </div>
                                    <div className="grid min-w-0 gap-2">
                                        <p className="text-sm font-bold">1. Pindai QR atau masukkan kunci manual</p>
                                        <code className="break-all rounded-3xl bg-white px-4 py-2 font-mono text-xs font-bold">{mfa.setupSecret}</code>
                                        <div className="flex flex-wrap gap-2">
                                            <Button type="button" variant="outline" size="sm" onClick={salinSecret}>
                                                {copied ? 'Tersalin' : 'Salin kunci'}
                                            </Button>
                                            <Button asChild variant="ghost" size="sm">
                                                <Link href="/keamanan-akun/mfa/batal" method="post" as="button" preserveScroll>
                                                    Batalkan
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                <form onSubmit={submitConfirmMfa} className="grid gap-4">
                                    <FormField id="mfa_setup_password" label="2. Konfirmasi password saat ini" error={confirmMfaForm.errors.current_password}>
                                        <PasswordInput
                                            id="mfa_setup_password"
                                            value={confirmMfaForm.data.current_password}
                                            onChange={(e) => confirmMfaForm.setData('current_password', e.target.value)}
                                            required
                                            autoComplete="current-password"
                                            className="h-11 px-5"
                                        />
                                    </FormField>
                                    <FormField id="mfa_setup_code" label="3. Masukkan kode 6 digit dari autentikator" error={confirmMfaForm.errors.code}>
                                        <Input
                                            id="mfa_setup_code"
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={12}
                                            value={confirmMfaForm.data.code}
                                            onChange={(e) => confirmMfaForm.setData('code', e.target.value)}
                                            placeholder="123456"
                                            required
                                            className="h-11 px-5 font-mono tracking-widest"
                                        />
                                    </FormField>
                                    <Button type="submit" disabled={confirmMfaForm.processing}>
                                        {confirmMfaForm.processing ? 'Memverifikasi' : 'Verifikasi dan aktifkan MFA'}
                                    </Button>
                                </form>
                            </div>
                        )}

                        {mfa.enabled && (
                            <div className="grid gap-6">
                                <div className="rounded-3xl bg-muted p-5 text-sm">
                                    <p className="font-bold">MFA aktif sejak {mfa.enabledAt ?? 'baru saja'}</p>
                                    <p className="mt-1 text-muted-foreground">Sisa kode pemulihan satu kali pakai: {mfa.recoveryRemaining} kode.</p>
                                </div>

                                <form onSubmit={submitRegenerateRecovery} className="grid gap-3 border-t border-line pt-5">
                                    <p className="text-sm font-bold">Buat ulang kode pemulihan</p>
                                    <FormField id="recovery_password" label="Password saat ini" error={recoveryForm.errors.current_password}>
                                        <PasswordInput
                                            id="recovery_password"
                                            value={recoveryForm.data.current_password}
                                            onChange={(e) => recoveryForm.setData('current_password', e.target.value)}
                                            required
                                            autoComplete="current-password"
                                            className="h-11 px-5"
                                        />
                                    </FormField>
                                    <div>
                                        <Button type="submit" variant="secondary" disabled={recoveryForm.processing}>
                                            Buat kode pemulihan baru
                                        </Button>
                                    </div>
                                </form>

                                <form onSubmit={submitDisableMfa} className="grid gap-3 border-t border-line pt-5">
                                    <p className="text-sm font-bold">Nonaktifkan MFA</p>
                                    <FormField id="disable_mfa_password" label="Password saat ini" error={disableMfaForm.errors.current_password}>
                                        <PasswordInput
                                            id="disable_mfa_password"
                                            value={disableMfaForm.data.current_password}
                                            onChange={(e) => disableMfaForm.setData('current_password', e.target.value)}
                                            required
                                            autoComplete="current-password"
                                            className="h-11 px-5"
                                        />
                                    </FormField>
                                    <FormField id="disable_mfa_code" label="Kode TOTP atau kode pemulihan" error={disableMfaForm.errors.code}>
                                        <Input
                                            id="disable_mfa_code"
                                            value={disableMfaForm.data.code}
                                            onChange={(e) => disableMfaForm.setData('code', e.target.value)}
                                            required
                                            maxLength={32}
                                            className="h-11 px-5 font-mono"
                                        />
                                    </FormField>
                                    <div>
                                        <Button type="submit" className="bg-coral text-ink hover:bg-coral/85" disabled={disableMfaForm.processing}>
                                            Nonaktifkan MFA
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-xl font-extrabold">
                            <KeyRound className="size-5" aria-hidden="true" />
                            Ubah Password
                        </CardTitle>
                        <CardDescription>
                            {akun.passwordChangedAt ? `Terakhir diubah pada ${akun.passwordChangedAt}.` : 'Gunakan password unik minimal 8 karakter dengan kombinasi huruf dan angka.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submitPassword} className="grid gap-4">
                            <FormField id="current_password" label="Password saat ini" error={passwordForm.errors.current_password}>
                                <PasswordInput
                                    id="current_password"
                                    value={passwordForm.data.current_password}
                                    onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                    required
                                    autoComplete="current-password"
                                    className="h-11 px-5"
                                />
                            </FormField>
                            <FormField id="new_password" label="Password baru" hint="Minimal 8 karakter, berisi huruf dan angka." error={passwordForm.errors.password}>
                                <PasswordInput
                                    id="new_password"
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    required
                                    autoComplete="new-password"
                                    className="h-11 px-5"
                                />
                            </FormField>
                            <FormField id="password_confirmation" label="Konfirmasi password baru" error={passwordForm.errors.password_confirmation}>
                                <PasswordInput
                                    id="password_confirmation"
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                    required
                                    autoComplete="new-password"
                                    className="h-11 px-5"
                                />
                            </FormField>
                            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                                <input
                                    type="checkbox"
                                    checked={passwordForm.data.logout_others}
                                    onChange={(e) => passwordForm.setData('logout_others', e.target.checked)}
                                    className="size-4 accent-brand"
                                />
                                Keluar dari sesi perangkat lain setelah password diubah
                            </label>
                            <div>
                                <Button type="submit" disabled={passwordForm.processing}>
                                    {passwordForm.processing ? 'Menyimpan' : 'Simpan password baru'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl font-extrabold">
                        <Laptop className="size-5" aria-hidden="true" />
                        Sesi Aktif
                    </CardTitle>
                    <CardDescription>
                        {akun.lastLoginAt
                            ? `Login terakhir tercatat pada ${akun.lastLoginAt}${akun.lastLoginIp ? ` dari IP ${akun.lastLoginIp}` : ''}.`
                            : 'Daftar sesi login Anda yang sedang aktif.'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6">
                    <div className="overflow-hidden rounded-3xl border border-line">
                        <Table>
                            <TableHeader className="bg-muted">
                                <TableRow>
                                    <TableHead className="pl-5">Perangkat</TableHead>
                                    <TableHead>IP</TableHead>
                                    <TableHead>Aktivitas terakhir</TableHead>
                                    <TableHead className="pr-5">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sessions.map((s) => (
                                    <TableRow key={s.id}>
                                        <TableCell className="py-4 pl-5 font-semibold">{s.perangkat}</TableCell>
                                        <TableCell className="font-mono text-xs">{s.ip ?? '-'}</TableCell>
                                        <TableCell>{s.terakhir_aktif}</TableCell>
                                        <TableCell className="pr-5">
                                            <Badge className={`rounded-3xl border-0 font-bold ${s.current ? 'bg-mint text-ink' : 'bg-muted text-ink'}`}>
                                                {s.current ? 'Perangkat ini' : 'Aktif'}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <form onSubmit={submitLogoutOthers} className="grid max-w-md gap-3">
                        <p className="text-sm font-bold">Hentikan sesi di perangkat lain</p>
                        <FormField id="session_password" label="Konfirmasi password saat ini" error={otherSessionsForm.errors.current_password}>
                            <PasswordInput
                                id="session_password"
                                value={otherSessionsForm.data.current_password}
                                onChange={(e) => otherSessionsForm.setData('current_password', e.target.value)}
                                required
                                autoComplete="current-password"
                                className="h-11 px-5"
                            />
                        </FormField>
                        <div>
                            <Button type="submit" variant="outline" disabled={otherSessionsForm.processing}>
                                Keluar dari semua sesi lain
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </DashboardTemplate>
    );
}
