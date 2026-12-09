import Logo from '@/components/atoms/Logo';
import Photo from '@/components/atoms/Photo';
import LoginForm from '@/components/organisms/LoginForm';
import AuthTemplate from '@/components/templates/AuthTemplate';

export interface LoginProps {
    /** Pengunjung dialihkan ke login dari halaman yang butuh sesi. */
    dialihkan: boolean;
}

export default function Login({ dialihkan }: LoginProps) {
    return (
        <AuthTemplate
            title="Masuk"
            aside={
                <div className="sticky top-3 h-[calc(100svh-1.5rem)] overflow-hidden rounded-3xl bg-ink">
                    <Photo id="1531482615713-2afd69097998" alt="Tim TI kampus bekerja di depan komputer" w={1000} h={1200} priority className="h-full w-full" />
                    <div className="absolute inset-x-6 bottom-6 rounded-3xl bg-sun p-7 text-ink">
                        <p className="text-2xl font-extrabold leading-tight tracking-tight">Satu akun untuk melapor, membalas petugas, dan melihat tiket sampai Selesai.</p>
                    </div>
                </div>
            }
        >
            <Logo />
            <h1 className="display mt-10 text-5xl">Masuk</h1>
            <p className="mt-3 text-pretty text-muted-foreground">Gunakan email dan password yang diberikan admin layanan TI.</p>
            <div className="mt-8">
                <LoginForm redirected={dialihkan} />
            </div>
            <p className="mt-6 text-pretty text-sm text-muted-foreground">Lupa password? Minta admin layanan TI untuk mengaturnya ulang.</p>
        </AuthTemplate>
    );
}
