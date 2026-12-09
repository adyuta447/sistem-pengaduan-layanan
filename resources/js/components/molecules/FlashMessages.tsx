import { usePage } from '@inertiajs/react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export interface FlashMessagesProps {
    className?: string;
}

/** Pesan sukses dari session flash dan ringkasan galat validasi, dalam bidang warna solid. */
export default function FlashMessages({ className }: FlashMessagesProps) {
    const { flash, errors } = usePage().props;
    const daftar = Object.values(errors ?? {});
    if (!flash.status && daftar.length === 0) return null;

    return (
        <div className={className}>
            {flash.status && (
                <Alert className="rounded-3xl border-0 bg-mint text-ink" role="status">
                    <CircleCheck aria-hidden="true" />
                    <AlertDescription className="font-semibold text-ink">{flash.status}</AlertDescription>
                </Alert>
            )}
            {daftar.length > 0 && (
                <Alert className="mt-3 rounded-3xl border-0 bg-coral text-ink first:mt-0">
                    <CircleAlert aria-hidden="true" />
                    <AlertDescription className="font-semibold text-ink">
                        {daftar.map((e) => (
                            <p key={e}>{e}</p>
                        ))}
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
}
