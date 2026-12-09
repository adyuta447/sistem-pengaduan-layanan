import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface PasswordInputProps extends Omit<ComponentProps<typeof Input>, 'type'> {}

/** Input password dengan tombol tampilkan/sembunyikan, agar salah ketik mudah dicek di ponsel. */
export default function PasswordInput({ className, ...props }: PasswordInputProps) {
    const [tampil, setTampil] = useState(false);
    return (
        <div className="relative">
            <Input type={tampil ? 'text' : 'password'} className={cn('pr-14', className)} {...props} />
            <button
                type="button"
                onClick={() => setTampil((v) => !v)}
                aria-label={tampil ? 'Sembunyikan password' : 'Tampilkan password'}
                aria-pressed={tampil}
                className="absolute inset-y-1 right-1 grid w-11 place-items-center rounded-3xl text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
            >
                {tampil ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
        </div>
    );
}
